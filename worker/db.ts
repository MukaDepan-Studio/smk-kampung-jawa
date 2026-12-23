/**
 * Row types, D1 -> API mappers, audit writes and the KV read cache.
 *
 * Column names stay snake_case in D1; every response uses the camelCase shapes
 * from src/lib/types.ts so the React app needs no translation layer.
 */
import type {
  Achievement,
  AdminRole,
  AdminUser,
  MetricScope,
  MetricSnapshot,
  PortalCategory,
  PortalLink,
  SpdkCategory,
  SpdkStatus,
  SpdkUnit,
  TeamMember,
  TimelineEvent,
  Tone,
} from '../src/lib/types';
import { HttpError } from './validate';

// ------------------------------------------------------------------ rows

export interface PortalLinkRow {
  id: string;
  title: string;
  description: string;
  url: string;
  image_key: string;
  image_position: string;
  category: PortalCategory;
  sort: number;
  visible: number;
  updated_by: string | null;
  updated_at: string;
}

export interface TeamMemberRow {
  id: string;
  name: string;
  role: string;
  team: string | null;
  image_key: string;
  bio: string | null;
  tags_json: string;
  links_json: string;
  tone: number;
  consent_on_file: number;
  sort: number;
  visible: number;
}

export interface AchievementRow {
  id: string;
  category: Achievement['category'];
  year: number;
  title: string;
  detail: string;
  level: Achievement['level'];
  approved: number;
  sort: number;
}

export interface TimelineRow {
  id: string;
  year: number;
  title: string;
  detail: string;
  sort: number;
}

export interface MetricRow {
  id: string;
  period: string;
  scope: MetricScope;
  key: string;
  value: number;
  unit: 'count' | 'percent';
  source: string;
  approved: number;
  updated_at: string;
}

export interface SpdkUnitRow {
  id: string;
  category: SpdkCategory;
  name: string;
  teacher: string;
  day: string;
  time: string;
  venue: string;
  quota: number;
  taken: number;
  gender: 'L' | 'P' | 'any';
  forms_json: string;
  ppki_ok: number;
  visible: number;
}

export interface SpdkRegistrationRow {
  id: string;
  student_ic_hash: string;
  student_name: string;
  form: number;
  class: string;
  unit_id: string;
  category: SpdkCategory;
  preference: number;
  status: SpdkStatus;
  receipt: string;
  created_at: string;
}

export interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  password_hash: string;
  salt: string;
  active: number;
  created_by: string | null;
  created_at: string;
  last_login: string | null;
}

export interface AuditRow {
  id: string;
  actor_id: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  before_json: string | null;
  after_json: string | null;
  ip_hash: string | null;
  created_at: string;
  actor_email?: string | null;
}

// ---------------------------------------------------------------- mappers

function parseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function parseTags(raw: string): string[] {
  const value = parseJson<unknown>(raw, []);
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function parseLinks(raw: string): { label: string; href: string }[] {
  const value = parseJson<unknown>(raw, []);
  if (!Array.isArray(value)) return [];
  const out: { label: string; href: string }[] = [];
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue;
    const record = item as Record<string, unknown>;
    if (typeof record.label === 'string' && typeof record.href === 'string') {
      out.push({ label: record.label, href: record.href });
    }
  }
  return out;
}

function parseForms(raw: string): number[] {
  const value = parseJson<unknown>(raw, []);
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is number => typeof item === 'number' && Number.isInteger(item));
}

export function toPortalLink(row: PortalLinkRow): PortalLink {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    url: row.url,
    imageKey: row.image_key,
    imagePosition: row.image_position,
    category: row.category,
    sort: row.sort,
    visible: row.visible === 1,
  };
}

export function toTeamMember(row: TeamMemberRow): TeamMember {
  const tone = (row.tone >= 1 && row.tone <= 5 ? row.tone : 1) as Tone;
  const tags = parseTags(row.tags_json);
  const links = parseLinks(row.links_json);
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    ...(row.team ? { team: row.team } : {}),
    image: row.image_key,
    ...(row.bio ? { bio: row.bio } : {}),
    ...(tags.length > 0 ? { tags } : {}),
    ...(links.length > 0 ? { links } : {}),
    tone,
    consentOnFile: row.consent_on_file === 1,
  };
}

export function toAchievement(row: AchievementRow): Achievement {
  return {
    id: row.id,
    category: row.category,
    year: row.year,
    title: row.title,
    detail: row.detail,
    level: row.level,
    approved: row.approved === 1,
  };
}

export function toTimelineEvent(row: TimelineRow): TimelineEvent {
  return { id: row.id, year: row.year, title: row.title, detail: row.detail };
}

export function toSpdkUnit(row: SpdkUnitRow): SpdkUnit {
  return {
    id: row.id,
    category: row.category,
    name: row.name,
    teacher: row.teacher,
    day: row.day,
    time: row.time,
    venue: row.venue,
    quota: row.quota,
    taken: row.taken,
    gender: row.gender,
    forms: parseForms(row.forms_json),
    ppkiOk: row.ppki_ok === 1,
    visible: row.visible === 1,
  };
}

export function toMetric(row: MetricRow): MetricSnapshot {
  return {
    id: row.id,
    period: row.period,
    scope: row.scope,
    key: row.key,
    value: row.value,
    unit: row.unit,
    source: row.source,
    approved: row.approved === 1,
    updatedAt: row.updated_at,
  };
}

export function toAdminUser(row: AdminUserRow): AdminUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    active: row.active === 1,
  };
}

// ------------------------------------------------------------------ audit

export interface AuditEntry {
  actorId: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  before?: unknown;
  after?: unknown;
  ipHash?: string | null;
}

function jsonForAudit(value: unknown): string | null {
  if (value === undefined) return null;
  const text = JSON.stringify(value);
  return text.length > 20_000 ? `${text.slice(0, 20_000)}...[truncated]` : text;
}

/**
 * Build the audit insert. Callers put it in the same D1 batch as the mutation,
 * so a mutation can never commit without its audit row.
 */
export function auditStatement(
  db: D1Database,
  entry: AuditEntry,
  id: string = crypto.randomUUID(),
): D1PreparedStatement {
  return db
    .prepare(
      `INSERT INTO audit_log (id, actor_id, action, entity, entity_id, before_json, after_json, ip_hash)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
    )
    .bind(
      id,
      entry.actorId,
      entry.action,
      entry.entity,
      entry.entityId,
      jsonForAudit(entry.before),
      jsonForAudit(entry.after),
      entry.ipHash ?? null,
    );
}

export async function writeAudit(db: D1Database, entry: AuditEntry): Promise<void> {
  await auditStatement(db, entry).run();
}

// ------------------------------------------------------------- read cache

export type WaitUntil = (promise: Promise<unknown>) => void;

/**
 * KV read-through cache. A stale or corrupt entry is a miss, never an error:
 * D1 is the source of truth.
 */
export async function cached<T>(
  env: Env,
  key: string,
  ttlSeconds: number,
  build: () => Promise<T>,
  waitUntil: WaitUntil,
): Promise<T> {
  const hit = await env.CACHE.get(key).catch(() => null);
  if (hit !== null) {
    try {
      return JSON.parse(hit) as T;
    } catch {
      // fall through to build
    }
  }
  const value = await build();
  waitUntil(
    env.CACHE.put(key, JSON.stringify(value), { expirationTtl: ttlSeconds }).catch(() => undefined),
  );
  return value;
}

export function bustPublicCache(env: Env, keys: string[], waitUntil: WaitUntil): void {
  for (const key of keys) waitUntil(env.CACHE.delete(key).catch(() => undefined));
}

// ------------------------------------------------------------------ guards

export function requireRow<T>(row: T | null, message: string): T {
  if (row === null) throw new HttpError(404, 'not_found', message);
  return row;
}

/** Reads an integer column from a COUNT(*) query without trusting the shape. */
export function countFrom(row: { n: number } | null): number {
  return typeof row?.n === 'number' ? row.n : 0;
}

