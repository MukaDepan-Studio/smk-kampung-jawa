/**
 * Public, unauthenticated reads. Cache-Control: public, max-age=60 and a 60s KV
 * entry. Only approved metrics and consented staff are ever returned, and no
 * student row is exposed.
 */
import { Hono } from 'hono';
import type { Context } from 'hono';
import type { MetricSnapshot, PortalLink, SpdkUnit, TeamMember } from '../../src/lib/types';
import { bustPublicCache, cached, toMetric, toPortalLink, toSpdkUnit, toTeamMember } from '../db';
import type { MetricRow, PortalLinkRow, SpdkUnitRow, TeamMemberRow } from '../db';
import type { AppEnv } from '../types';
import { isWindowOpen, readWindow } from '../window';

export const PUBLIC_CACHE_SECONDS = 60;

const publicRoutes = new Hono<AppEnv>();

function cacheKey(...parts: string[]): string {
  return `pub:${parts.join(':')}`;
}

function setPublicCache(c: Context<AppEnv>): void {
  c.header('Cache-Control', `public, max-age=${PUBLIC_CACHE_SECONDS}`);
}

publicRoutes.get('/links', async (c) => {
  setPublicCache(c);
  const links = await cached<PortalLink[]>(
    c.env,
    cacheKey('links'),
    PUBLIC_CACHE_SECONDS,
    async () => {
      const rows = await c.env.DB.prepare(
        'SELECT * FROM portal_links WHERE visible = 1 ORDER BY sort ASC, title ASC',
      ).all<PortalLinkRow>();
      return rows.results.map(toPortalLink);
    },
    (promise) => c.executionCtx.waitUntil(promise),
  );
  return c.json(links);
});

publicRoutes.get('/metrics', async (c) => {
  setPublicCache(c);
  const period = c.req.query('period') ?? null;
  if (period !== null && !/^\d{4}(-\d{2})?$/.test(period)) {
    return c.json({ error: 'invalid_query', message: 'period: format YYYY atau YYYY-MM.' }, 400);
  }

  const metrics = await cached<MetricSnapshot[]>(
    c.env,
    cacheKey('metrics', period ?? 'all'),
    PUBLIC_CACHE_SECONDS,
    async () => {
      const statement =
        period === null
          ? c.env.DB.prepare(
              'SELECT * FROM metric_snapshots WHERE approved = 1 ORDER BY period DESC, scope ASC, key ASC',
            )
          : c.env.DB.prepare(
              'SELECT * FROM metric_snapshots WHERE approved = 1 AND period = ?1 ORDER BY scope ASC, key ASC',
            ).bind(period);
      const rows = await statement.all<MetricRow>();
      return rows.results.map(toMetric);
    },
    (promise) => c.executionCtx.waitUntil(promise),
  );
  return c.json(metrics);
});

publicRoutes.get('/team', async (c) => {
  setPublicCache(c);
  const team = await cached<TeamMember[]>(
    c.env,
    cacheKey('team'),
    PUBLIC_CACHE_SECONDS,
    async () => {
      const rows = await c.env.DB.prepare(
        'SELECT * FROM team_members WHERE consent_on_file = 1 AND visible = 1 ORDER BY sort ASC, name ASC',
      ).all<TeamMemberRow>();
      return rows.results.map(toTeamMember);
    },
    (promise) => c.executionCtx.waitUntil(promise),
  );
  return c.json(team);
});

publicRoutes.get('/spdk/units', async (c) => {
  setPublicCache(c);
  const rawForm = c.req.query('form');
  const rawGender = c.req.query('gender');

  let form: number | null = null;
  if (rawForm !== undefined && rawForm !== '') {
    const parsed = Number(rawForm);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
      return c.json({ error: 'invalid_query', message: 'form: 1 hingga 5.' }, 400);
    }
    form = parsed;
  }

  if (rawGender !== undefined && rawGender !== '' && rawGender !== 'L' && rawGender !== 'P') {
    return c.json({ error: 'invalid_query', message: 'gender: L atau P.' }, 400);
  }
  const gender = rawGender === 'L' || rawGender === 'P' ? rawGender : null;

  const units = await cached<SpdkUnit[]>(
    c.env,
    cacheKey('spdk:units', form === null ? 'all' : String(form), gender ?? 'all'),
    PUBLIC_CACHE_SECONDS,
    async () => {
      const rows = await c.env.DB.prepare(
        'SELECT * FROM spdk_units WHERE visible = 1 ORDER BY category ASC, name ASC',
      ).all<SpdkUnitRow>();
      return rows.results
        .map(toSpdkUnit)
        .filter((unit) => (form === null ? true : unit.forms.includes(form)))
        .filter((unit) => (gender === null ? true : unit.gender === 'any' || unit.gender === gender));
    },
    (promise) => c.executionCtx.waitUntil(promise),
  );
  return c.json(units);
});

publicRoutes.get('/spdk/window', async (c) => {
  setPublicCache(c);
  const window = await readWindow(c.env);
  return c.json({
    open: isWindowOpen(window),
    mode: window.mode,
    opensAt: window.opensAt,
    closesAt: window.closesAt,
  });
});

/** Internal hook for admin mutations that change public data. */
export function invalidatePublic(env: Env, waitUntil: (promise: Promise<unknown>) => void, keys: string[]): void {
  bustPublicCache(env, keys.map((key) => `pub:${key}`), waitUntil);
}

export default publicRoutes;
