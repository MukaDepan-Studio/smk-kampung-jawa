/**
 * Sessions, login, CSRF and role gates.
 *
 * - 32 random bytes per session token, stored only as SHA-256 in `sessions`.
 * - Cookie `smkkj_session`: HttpOnly, Secure, SameSite=Lax, 8h sliding expiry.
 * - CSRF double submit: `smkkj_csrf` cookie (readable by the SPA) must equal the
 *   `X-CSRF-Token` header on every authenticated mutation.
 * - Login rate limit: 5 attempts / 15 min per email and per IP, counters in KV.
 */
import type { Context, MiddlewareHandler } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import type { AdminRole } from '../src/lib/types';
import { clientIp, hashIp, requireSecret } from './config';
import { randomToken, sha256Hex, timingSafeEqual, verifyPassword, derivePassword } from './crypto';
import { type AdminUserRow, toAdminUser, writeAudit } from './db';
import type { AppEnv, SessionUser } from './types';
import { HttpError, readJson, requiredString } from './validate';

export const SESSION_COOKIE = 'smkkj_session';
export const CSRF_COOKIE = 'smkkj_csrf';
const SESSION_TTL_SECONDS = 8 * 60 * 60;
const SESSION_SLIDE_AFTER_SECONDS = 4 * 60 * 60;

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_SECONDS = 15 * 60;
const RATE_LIMIT_WINDOW_MS = RATE_LIMIT_WINDOW_SECONDS * 1000;

/** 32 zero bytes. Used to spend the same CPU when the email is unknown. */
const DUMMY_SALT = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';

interface SessionRow {
  token_hash: string;
  expires_at: string;
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  active: number;
}

interface RateState {
  n: number;
  t: number;
}

function sessionUser(row: SessionRow): SessionUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    active: row.active === 1,
  };
}

function setAuthCookies(c: Context<AppEnv>, token: string, csrfToken: string): void {
  const common = {
    path: '/',
    secure: true,
    sameSite: 'Lax' as const,
    maxAge: SESSION_TTL_SECONDS,
  };
  setCookie(c, SESSION_COOKIE, token, { ...common, httpOnly: true });
  setCookie(c, CSRF_COOKIE, csrfToken, { ...common, httpOnly: false });
}

function clearAuthCookies(c: Context<AppEnv>): void {
  deleteCookie(c, SESSION_COOKIE, { path: '/', secure: true, sameSite: 'Lax' });
  deleteCookie(c, CSRF_COOKIE, { path: '/', secure: true, sameSite: 'Lax' });
}

async function createSession(
  env: Env,
  userId: string,
): Promise<{ token: string; expiresAt: string }> {
  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?1, ?2, ?3)')
    .bind(tokenHash, userId, expiresAt)
    .run();
  return { token, expiresAt };
}

export interface ActiveSession {
  user: SessionUser;
  tokenHash: string;
  expiresAt: string;
}

/**
 * Reads and validates the session cookie. Expired rows are deleted; a session
 * with less than four hours left is extended (sliding expiry).
 */
export async function readSession(c: Context<AppEnv>): Promise<ActiveSession | null> {
  const token = getCookie(c, SESSION_COOKIE);
  if (!token) return null;

  const tokenHash = await sha256Hex(token);
  const row = await c.env.DB.prepare(
    `SELECT s.token_hash, s.expires_at, u.id, u.email, u.name, u.role, u.active
       FROM sessions s
       JOIN admin_users u ON u.id = s.user_id
      WHERE s.token_hash = ?1`,
  )
    .bind(tokenHash)
    .first<SessionRow>();

  if (!row) return null;

  const expiresMs = Date.parse(row.expires_at);
  const now = Date.now();
  if (!Number.isFinite(expiresMs) || expiresMs <= now) {
    await c.env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?1').bind(tokenHash).run();
    clearAuthCookies(c);
    return null;
  }

  if (row.active !== 1) {
    await c.env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?1').bind(tokenHash).run();
    clearAuthCookies(c);
    return null;
  }

  if (expiresMs - now < SESSION_SLIDE_AFTER_SECONDS * 1000) {
    const extended = new Date(now + SESSION_TTL_SECONDS * 1000).toISOString();
    await c.env.DB.prepare('UPDATE sessions SET expires_at = ?1 WHERE token_hash = ?2')
      .bind(extended, tokenHash)
      .run();
    setAuthCookies(c, token, randomToken(24));
    return { user: sessionUser(row), tokenHash, expiresAt: extended };
  }

  return { user: sessionUser(row), tokenHash, expiresAt: row.expires_at };
}

// ---------------------------------------------------------------- rate limit

async function readRate(env: Env, key: string): Promise<RateState | null> {
  const raw = await env.CACHE.get(key).catch(() => null);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed !== 'object' || parsed === null) return null;
    const record = parsed as Record<string, unknown>;
    if (typeof record.n !== 'number' || typeof record.t !== 'number') return null;
    return { n: record.n, t: record.t };
  } catch {
    return null;
  }
}

async function bumpRate(env: Env, key: string, state: RateState | null): Promise<void> {
  const now = Date.now();
  const fresh = state === null || state.t <= now;
  const next: RateState = fresh
    ? { n: 1, t: now + RATE_LIMIT_WINDOW_MS }
    : { n: state.n + 1, t: state.t };
  const ttl = Math.max(1, Math.ceil((next.t - now) / 1000));
  await env.CACHE.put(key, JSON.stringify(next), { expirationTtl: ttl }).catch(() => undefined);
}

/** Returns seconds to wait when limited, `null` when allowed. */
async function checkRateLimit(env: Env, keys: string[]): Promise<number | null> {
  const now = Date.now();
  let wait = 0;
  for (const key of keys) {
    const state = await readRate(env, key);
    if (!state) continue;
    if (state.t > now && state.n >= RATE_LIMIT_MAX) {
      wait = Math.max(wait, Math.ceil((state.t - now) / 1000));
    }
  }
  return wait > 0 ? wait : null;
}

async function recordFailure(env: Env, keys: string[]): Promise<void> {
  for (const key of keys) {
    const state = await readRate(env, key);
    await bumpRate(env, key, state);
  }
}

// ---------------------------------------------------------------- middleware

export function requireRole(...roles: AdminRole[]): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const session = await readSession(c);
    if (!session) {
      throw new HttpError(401, 'unauthenticated', 'Sesi tamat. Sila masuk semula.');
    }
    if (!roles.includes(session.user.role)) {
      throw new HttpError(403, 'forbidden', 'Peranan anda tidak dibenarkan untuk tindakan ini.');
    }
    c.set('user', session.user);
    await next();
  };
}

export const requireCsrf: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (c.req.method === 'GET' || c.req.method === 'HEAD' || c.req.method === 'OPTIONS') {
    return next();
  }
  const cookie = getCookie(c, CSRF_COOKIE);
  const header = c.req.header('X-CSRF-Token');
  if (!cookie || !header || !timingSafeEqual(cookie, header)) {
    throw new HttpError(403, 'csrf_failed', 'Token CSRF tidak sah. Muat semula halaman.');
  }
  c.set('csrfToken', cookie);
  await next();
};

/** Sets `ipHash` for the audit log. Never stores or returns the raw IP. */
export const attachIpHash: MiddlewareHandler<AppEnv> = async (c, next) => {
  const ip = clientIp(c.req.raw.headers);
  c.set('ipHash', await hashIp(c.env, ip));
  await next();
};

// -------------------------------------------------------------------- routes

export async function loginHandler(c: Context<AppEnv>): Promise<Response> {
  const body = await readJson(c);
  const email = requiredString(body, 'email', { max: 254 }).toLowerCase();
  const password = requiredString(body, 'password', { min: 1, max: 200, trim: false });

  const ip = clientIp(c.req.raw.headers);
  const emailKey = `rl:login:email:${await sha256Hex(email)}`;
  const ipKey = `rl:login:ip:${await sha256Hex(ip)}`;

  const limited = await checkRateLimit(c.env, [emailKey, ipKey]);
  if (limited !== null) {
    c.header('Retry-After', String(limited));
    return c.json(
      {
        error: 'rate_limited',
        message: `Terlalu banyak percubaan. Cuba lagi dalam ${Math.ceil(limited / 60)} minit.`,
      },
      429,
    );
  }

  const row = await c.env.DB.prepare('SELECT * FROM admin_users WHERE email = ?1')
    .bind(email)
    .first<AdminUserRow>();

  if (!row) {
    // Spend the same PBKDF2 work so a missing email is not faster than a wrong password.
    await derivePassword(password, DUMMY_SALT);
    await recordFailure(c.env, [emailKey, ipKey]);
    throw new HttpError(401, 'invalid_credentials', 'E-mel atau kata laluan tidak sah.');
  }

  const valid = await verifyPassword(password, row.password_hash, row.salt);
  if (!valid || row.active !== 1) {
    await recordFailure(c.env, [emailKey, ipKey]);
    throw new HttpError(401, 'invalid_credentials', 'E-mel atau kata laluan tidak sah.');
  }

  await c.env.CACHE.delete(emailKey).catch(() => undefined);
  await c.env.CACHE.delete(ipKey).catch(() => undefined);

  const session = await createSession(c.env, row.id);
  const csrfToken = randomToken(24);
  setAuthCookies(c, session.token, csrfToken);

  const now = new Date().toISOString();
  await c.env.DB.prepare('UPDATE admin_users SET last_login = ?1 WHERE id = ?2')
    .bind(now, row.id)
    .run();

  await writeAudit(c.env.DB, {
    actorId: row.id,
    action: 'auth.login',
    entity: 'admin_users',
    entityId: row.id,
    after: { lastLogin: now },
    ipHash: c.get('ipHash') ?? (await hashIp(c.env, ip)),
  });

  return c.json({ user: toAdminUser(row), csrfToken });
}

export async function logoutHandler(c: Context<AppEnv>): Promise<Response> {
  const token = getCookie(c, SESSION_COOKIE);
  if (token) {
    const session = await readSession(c);
    if (session) {
      const headerToken = c.req.header('X-CSRF-Token');
      const cookieToken = getCookie(c, CSRF_COOKIE);
      if (!headerToken || !cookieToken || !timingSafeEqual(headerToken, cookieToken)) {
        throw new HttpError(403, 'csrf_failed', 'Token CSRF tidak sah. Muat semula halaman.');
      }
      await c.env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?1')
        .bind(session.tokenHash)
        .run();
      await writeAudit(c.env.DB, {
        actorId: session.user.id,
        action: 'auth.logout',
        entity: 'sessions',
        entityId: session.user.id,
        ipHash: c.get('ipHash') ?? null,
      });
    }
  }
  clearAuthCookies(c);
  return c.body(null, 204);
}

export async function meHandler(c: Context<AppEnv>): Promise<Response> {
  const session = await readSession(c);
  if (!session) {
    return c.json({ error: 'unauthenticated', message: 'Tiada sesi aktif.' }, 401);
  }
  if (!getCookie(c, CSRF_COOKIE)) {
    setAuthCookies(c, getCookie(c, SESSION_COOKIE) ?? '', randomToken(24));
  }
  return c.json({ user: session.user });
}

/** Exported for the seed script and tests. */
export function sessionSecret(env: Env): string {
  return requireSecret(env, 'SESSION_SECRET');
}
