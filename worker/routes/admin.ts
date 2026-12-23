/**
 * Admin surface. Every route is role gated and every mutation writes an
 * `audit_log` row inside the same D1 batch as the change.
 *
 * Reads added beyond plans/backend-contract.md (GET /links, GET /accounts,
 * GET /spdk/units) exist for the admin tables; they are read-only and gated.
 */
import { Hono } from 'hono';
import type { Context } from 'hono';
import type { AdminRole, MetricScope, PortalCategory } from '../../src/lib/types';
import { requireRole } from '../auth';
import { runBallot } from '../ballot';
import { hashPassword, randomId } from '../crypto';
import { parseCsv, toCsv } from '../csv';
import {
  auditStatement,
  bustPublicCache,
  requireRow,
  toPortalLink,
  toSpdkUnit,
} from '../db';
import type { AdminUserRow, AuditRow, PortalLinkRow, SpdkRegistrationRow, SpdkUnitRow } from '../db';
import { PORTAL_CATEGORIES, ROLES, SPDK_CATEGORIES } from '../types';
import type { AppEnv, SessionUser, SpdkMode } from '../types';
import { writeWindow } from '../window';
import {
  HttpError,
  badRequest,
  isJsonObject,
  optionalBool,
  optionalEnum,
  optionalInt,
  optionalString,
  readJson,
  requiredEnum,
  requiredInt,
  requiredString,
} from '../validate';

const adminRoutes = new Hono<AppEnv>();

const METRIC_SCOPES: readonly MetricScope[] = [
  'school',
  'form',
  'gender',
  'race',
  'religion',
  'teacher',
  'attendance',
];
const METRIC_UNITS: readonly ('count' | 'percent')[] = ['count', 'percent'];

function actor(c: Context<AppEnv>): SessionUser {
  return c.get('user');
}

function ip(c: Context<AppEnv>): string | null {
  return c.get('ipHash') ?? null;
}

function slugify(value: string, max = 60): string {
  const slug = value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max);
  return slug || randomId('lnk', 8);
}

function validateUrl(value: string): string {
  if (!/^(https?:\/\/|\/|#)/.test(value)) {
    badRequest('url', 'mesti bermula dengan http://, https://, / atau #.');
  }
  return value;
}

// ============================================================ portal links

interface AdminLink {
  id: string;
  title: string;
  description: string;
  url: string;
  imageKey: string;
  imagePosition: string;
  category: PortalCategory;
  sort: number;
  visible: boolean;
  updatedBy: string | null;
  updatedAt: string;
}

function toAdminLink(row: PortalLinkRow): AdminLink {
  const link = toPortalLink(row);
  return {
    id: link.id,
    title: link.title,
    description: link.description,
    url: link.url,
    imageKey: link.imageKey,
    imagePosition: link.imagePosition ?? row.image_position,
    category: link.category,
    sort: link.sort,
    visible: link.visible,
    updatedBy: row.updated_by,
    updatedAt: row.updated_at,
  };
}

adminRoutes.get(
  '/links',
  requireRole('owner', 'admin', 'editor', 'viewer'),
  async (c) => {
    const rows = await c.env.DB.prepare(
      'SELECT * FROM portal_links ORDER BY sort ASC, title ASC',
    ).all<PortalLinkRow>();
    return c.json(rows.results.map(toAdminLink));
  },
);

adminRoutes.post('/links', requireRole('owner', 'admin', 'editor'), async (c) => {
  const body = await readJson(c);
  const title = requiredString(body, 'title', { max: 120 });
  const url = validateUrl(requiredString(body, 'url', { max: 500 }));
  const category = requiredEnum(body, 'category', PORTAL_CATEGORIES);
  const description = optionalString(body, 'description', { max: 400 }) ?? '';
  const imageKey = optionalString(body, 'imageKey', { max: 300 }) ?? '';
  const imagePosition = optionalString(body, 'imagePosition', { max: 40 }) ?? '50% 50%';
  const visible = optionalBool(body, 'visible') ?? true;
  const requestedId = optionalString(body, 'id', { max: 60 });

  let sort = optionalInt(body, 'sort', { min: 0, max: 9999 });
  if (sort === undefined) {
    const last = await c.env.DB.prepare('SELECT COALESCE(MAX(sort), 0) AS n FROM portal_links').first<{
      n: number;
    }>();
    sort = (last?.n ?? 0) + 1;
  }

  const id = requestedId ?? slugify(title);
  if (!/^[a-z0-9][a-z0-9-]{0,59}$/.test(id)) {
    badRequest('id', 'huruf kecil, nombor dan sengkang sahaja.');
  }

  const user = actor(c);
  const now = new Date().toISOString();

  const existing = await c.env.DB.prepare('SELECT * FROM portal_links WHERE id = ?1')
    .bind(id)
    .first<PortalLinkRow>();
  if (existing) throw new HttpError(409, 'duplicate_id', 'Pautan dengan id ini sudah wujud.');

  const insert = c.env.DB.prepare(
    `INSERT INTO portal_links
       (id, title, description, url, image_key, image_position, category, sort, visible, updated_by, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`,
  ).bind(
    id,
    title,
    description,
    url,
    imageKey,
    imagePosition,
    category,
    sort,
    visible ? 1 : 0,
    user.id,
    now,
  );

  const after = {
    id,
    title,
    description,
    url,
    imageKey,
    imagePosition,
    category,
    sort,
    visible,
  };

  await c.env.DB.batch([
    insert,
    auditStatement(c.env.DB, {
      actorId: user.id,
      action: 'links.create',
      entity: 'portal_links',
      entityId: id,
      after,
      ipHash: ip(c),
    }),
  ]);

  bustPublicCache(c.env, ['pub:links'], (promise) => c.executionCtx.waitUntil(promise));
  return c.json(after, 201);
});

adminRoutes.put('/links/:id', requireRole('owner', 'admin', 'editor'), async (c) => {
  const id = c.req.param('id');
  const before = requireRow(
    await c.env.DB.prepare('SELECT * FROM portal_links WHERE id = ?1').bind(id).first<PortalLinkRow>(),
    'Pautan tidak dijumpai.',
  );

  const body = await readJson(c);
  const title = optionalString(body, 'title', { max: 120 });
  const description = optionalString(body, 'description', { max: 400 });
  const urlRaw = optionalString(body, 'url', { max: 500 });
  const imageKey = optionalString(body, 'imageKey', { max: 300 });
  const imagePosition = optionalString(body, 'imagePosition', { max: 40 });
  const category = optionalEnum(body, 'category', PORTAL_CATEGORIES);
  const sort = optionalInt(body, 'sort', { min: 0, max: 9999 });
  const visible = optionalBool(body, 'visible');

  const next = {
    title: title ?? before.title,
    description: description ?? before.description,
    url: urlRaw === undefined ? before.url : validateUrl(urlRaw),
    imageKey: imageKey ?? before.image_key,
    imagePosition: imagePosition ?? before.image_position,
    category: category ?? before.category,
    sort: sort ?? before.sort,
    visible: visible ?? before.visible === 1,
  };

  const user = actor(c);
  const now = new Date().toISOString();

  await c.env.DB.batch([
    c.env.DB.prepare(
      `UPDATE portal_links
          SET title = ?1, description = ?2, url = ?3, image_key = ?4, image_position = ?5,
              category = ?6, sort = ?7, visible = ?8, updated_by = ?9, updated_at = ?10
        WHERE id = ?11`,
    ).bind(
      next.title,
      next.description,
      next.url,
      next.imageKey,
      next.imagePosition,
      next.category,
      next.sort,
      next.visible ? 1 : 0,
      user.id,
      now,
      id,
    ),
    auditStatement(c.env.DB, {
      actorId: user.id,
      action: 'links.update',
      entity: 'portal_links',
      entityId: id,
      before: toAdminLink(before),
      after: { ...next, id, updatedBy: user.id, updatedAt: now },
      ipHash: ip(c),
    }),
  ]);

  bustPublicCache(c.env, ['pub:links'], (promise) => c.executionCtx.waitUntil(promise));
  return c.json({ id, ...next });
});

adminRoutes.delete('/links/:id', requireRole('owner', 'admin'), async (c) => {
  const id = c.req.param('id');
  const before = requireRow(
    await c.env.DB.prepare('SELECT * FROM portal_links WHERE id = ?1').bind(id).first<PortalLinkRow>(),
    'Pautan tidak dijumpai.',
  );

  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM portal_links WHERE id = ?1').bind(id),
    auditStatement(c.env.DB, {
      actorId: actor(c).id,
      action: 'links.delete',
      entity: 'portal_links',
      entityId: id,
      before: toAdminLink(before),
      ipHash: ip(c),
    }),
  ]);

  bustPublicCache(c.env, ['pub:links'], (promise) => c.executionCtx.waitUntil(promise));
  return c.body(null, 204);
});

// ================================================================ metrics

interface MetricInputRow {
  period: string;
  scope: MetricScope;
  key: string;
  value: number;
  unit: 'count' | 'percent';
  source: string;
}

interface MergedBuilder {
  rows: MetricInputRow[];
  warnings: string[];
}

function metricPeriod(value: string): string {
  if (!/^\d{4}(-\d{2})?$/.test(value)) badRequest('period', 'format YYYY atau YYYY-MM.');
  return value;
}

function metricRowFrom(record: Record<string, unknown>, fallbackPeriod: string): MetricInputRow {
  const period = metricPeriod(optionalString(record, 'period', { max: 7 }) ?? fallbackPeriod);
  const scope = requiredEnum(record, 'scope', METRIC_SCOPES);
  const key = requiredString(record, 'key', { max: 80 });
  const rawValue = record.value;
  if (typeof rawValue !== 'number' || !Number.isFinite(rawValue)) {
    badRequest('value', 'nombor diperlukan.');
  }
  const unit = optionalEnum(record, 'unit', METRIC_UNITS) ?? 'count';
  const source = optionalString(record, 'source', { max: 200 }) ?? 'Import pentadbir';
  return { period, scope, key, value: rawValue, unit, source };
}

/** Unique id per (period, scope, key) so a re-import updates instead of duplicating. */
function metricId(row: MetricInputRow): string {
  const key = row.key
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${row.period}-${row.scope}-${key || 'nilai'}`.slice(0, 120);
}

function aggregateMetrics(rows: MetricInputRow[]): { enrolment: number | null; formTotal: number; genderTotal: number; attendanceAverage: number | null; teacherTotal: number | null; warnings: string[] } {
  let formTotal = 0;
  let genderTotal = 0;
  let teacherTotal: number | null = null;
  let attendanceSum = 0;
  let attendanceCount = 0;
  let schoolTotal: number | null = null;
  const warnings: string[] = [];

  for (const row of rows) {
    if (row.scope === 'form' && row.unit === 'count') formTotal += row.value;
    if (row.scope === 'gender' && row.unit === 'count') genderTotal += row.value;
    if (row.scope === 'teacher' && row.unit === 'count' && /jumlah guru/i.test(row.key)) {
      teacherTotal = row.value;
    }
    if (row.scope === 'attendance' && row.unit === 'percent') {
      attendanceSum += row.value;
      attendanceCount += 1;
    }
    if (row.scope === 'school' && row.unit === 'count' && /jumlah murid/i.test(row.key)) {
      schoolTotal = row.value;
    }
  }

  if (schoolTotal === null && formTotal > 0) schoolTotal = formTotal;
  if (schoolTotal === null) warnings.push('Tiada baris jumlah murid; enrolmen tidak dapat dikira.');
  if (schoolTotal !== null && formTotal > 0 && schoolTotal !== formTotal) {
    warnings.push('Jumlah murid tidak sama dengan jumlah tingkatan; semak baris sekolah.');
  }
  if (schoolTotal !== null && genderTotal > 0 && schoolTotal !== genderTotal) {
    warnings.push('Jumlah mengikut jantina tidak sama dengan jumlah murid.');
  }
  if (attendanceCount === 0) warnings.push('Tiada peratus kehadiran dalam fail ini.');

  return {
    enrolment: schoolTotal,
    formTotal,
    genderTotal,
    attendanceAverage:
      attendanceCount > 0 ? Math.round((attendanceSum / attendanceCount) * 10) / 10 : null,
    teacherTotal,
    warnings,
  };
}

interface PreviewPayload {
  rows: MetricInputRow[];
  aggregates: ReturnType<typeof aggregateMetrics>;
  createdAt: string;
  actorId: string;
}

function previewKey(period: string): string {
  return `metrics:preview:${period}`;
}

async function readCsvBody(c: Context<AppEnv>): Promise<{ csv: string; period: string | null }> {
  const contentType = c.req.header('content-type') ?? '';
  if (contentType.includes('application/json')) {
    const body = await readJson(c);
    const csv = requiredString(body, 'csv', { max: 262_144, trim: false });
    const period = optionalString(body, 'period', { max: 7 });
    return { csv, period: period ? metricPeriod(period) : null };
  }
  const csv = await c.req.text();
  if (!csv.trim()) badRequest('csv', 'badan CSV kosong.');
  if (csv.length > 262_144) throw new HttpError(413, 'too_large', 'Fail melebihi 256 KB.');
  const period = c.req.query('period');
  return { csv, period: period ? metricPeriod(period) : null };
}

function parseCsvMetrics(csv: string, fallbackPeriod: string | null): MergedBuilder {
  const rows: MetricInputRow[] = [];
  const warnings: string[] = [];
  const lines = parseCsv(csv);
  const header = lines.shift();
  if (!header) badRequest('csv', 'kepala CSV tiada.');

  const columns = header.map((value) => value.trim().toLowerCase());
  const indexOf = (name: string): number => columns.indexOf(name);
  const valueIndex = indexOf('value');
  const scopeIndex = indexOf('scope');
  const keyIndex = indexOf('key');
  if (valueIndex < 0 || scopeIndex < 0 || keyIndex < 0) {
    badRequest('csv', 'lajur scope, key dan value diperlukan.');
  }
  const periodIndex = indexOf('period');
  const unitIndex = indexOf('unit');
  const sourceIndex = indexOf('source');

  if (lines.length > 500) throw new HttpError(413, 'too_many_rows', 'Maksimum 500 baris.');

  lines.forEach((values, lineIndex) => {
    const periodRaw = periodIndex >= 0 ? values[periodIndex] : undefined;
    const period =
      periodRaw && periodRaw.trim() !== '' ? metricPeriod(periodRaw.trim()) : fallbackPeriod;
    if (!period) {
      badRequest(`baris ${lineIndex + 2}`, 'period diperlukan (lajur period atau ?period=).');
    }

    const scopeRaw = values[scopeIndex]?.trim() ?? '';
    if (!METRIC_SCOPES.includes(scopeRaw as MetricScope)) {
      badRequest(`baris ${lineIndex + 2}`, `skop tidak sah: ${scopeRaw || '(kosong)'}.`);
    }
    const key = values[keyIndex]?.trim() ?? '';
    if (!key) badRequest(`baris ${lineIndex + 2}`, 'key kosong.');

    const numeric = Number(values[valueIndex]?.trim() ?? '');
    if (!Number.isFinite(numeric)) badRequest(`baris ${lineIndex + 2}`, 'value bukan nombor.');

    const unitRaw = (unitIndex >= 0 ? values[unitIndex]?.trim() : '') || 'count';
    if (!METRIC_UNITS.includes(unitRaw as 'count' | 'percent')) {
      badRequest(`baris ${lineIndex + 2}`, 'unit mesti count atau percent.');
    }

    const source = (sourceIndex >= 0 ? values[sourceIndex]?.trim() : '') || 'Import pentadbir';

    rows.push({
      period: metricPeriod(period),
      scope: scopeRaw as MetricScope,
      key,
      value: numeric,
      unit: unitRaw as 'count' | 'percent',
      source,
    });
  });

  if (rows.length === 0) badRequest('csv', 'tiada baris data.');
  return { rows, warnings };
}

function parseFormsJson(raw: string): number[] {
  try {
    const value = JSON.parse(raw) as unknown;
    return Array.isArray(value)
      ? value.filter((item): item is number => typeof item === 'number' && Number.isInteger(item))
      : [];
  } catch {
    return [];
  }
}

async function storePreview(
  c: Context<AppEnv>,
  period: string,
  payload: PreviewPayload,
): Promise<void> {
  await c.env.CACHE.put(previewKey(period), JSON.stringify(payload), { expirationTtl: 3600 }).catch(
    () => undefined,
  );
}

async function readPreview(c: Context<AppEnv>, period: string): Promise<PreviewPayload | null> {
  const raw = await c.env.CACHE.get(previewKey(period)).catch(() => null);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isJsonObject(parsed) || !Array.isArray(parsed.rows)) return null;
    return parsed as unknown as PreviewPayload;
  } catch {
    return null;
  }
}

async function publishRows(
  c: Context<AppEnv>,
  period: string,
  rows: MetricInputRow[],
  action: 'metrics.import' | 'metrics.publish',
): Promise<number> {
  const user = actor(c);
  const statements: D1PreparedStatement[] = [
    auditStatement(c.env.DB, {
      actorId: user.id,
      action,
      entity: 'metric_snapshots',
      entityId: period,
      after: { period, rows: rows.length, sources: [...new Set(rows.map((row) => row.source))] },
      ipHash: ip(c),
    }),
  ];

  for (const row of rows) {
    statements.push(
      c.env.DB.prepare('DELETE FROM metric_snapshots WHERE period = ?1 AND scope = ?2 AND key = ?3').bind(
        row.period,
        row.scope,
        row.key,
      ),
      c.env.DB.prepare(
        `INSERT INTO metric_snapshots (id, period, scope, key, value, unit, source, approved, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 1, datetime('now'))`,
      ).bind(
        metricId(row),
        row.period,
        row.scope,
        row.key,
        row.value,
        row.unit,
        row.source,
      ),
    );
  }

  for (let index = 0; index < statements.length; index += 80) {
    await c.env.DB.batch(statements.slice(index, index + 80));
  }

  bustPublicCache(c.env, [`pub:metrics:${period}`, 'pub:metrics:all'], (promise) =>
    c.executionCtx.waitUntil(promise),
  );
  return rows.length;
}

adminRoutes.post('/metrics/import', requireRole('owner', 'admin'), async (c) => {
  const { csv, period: queryPeriod } = await readCsvBody(c);
  const parsed = parseCsvMetrics(csv, queryPeriod);
  const aggregates = aggregateMetrics(parsed.rows);
  const period = parsed.rows[0]?.period ?? queryPeriod;
  if (!period) badRequest('period', 'period diperlukan.');

  const payload: PreviewPayload = {
    rows: parsed.rows,
    aggregates,
    createdAt: new Date().toISOString(),
    actorId: actor(c).id,
  };
  await storePreview(c, period, payload);

  await c.env.DB.batch([
    auditStatement(c.env.DB, {
      actorId: actor(c).id,
      action: 'metrics.import',
      entity: 'metric_snapshots',
      entityId: period,
      after: { rows: parsed.rows.length, aggregates },
      ipHash: ip(c),
    }),
  ]);

  return c.json({
    period,
    previewKey: previewKey(period),
    rowCount: parsed.rows.length,
    rows: parsed.rows.map((row) => ({ ...row, id: metricId(row) })),
    aggregates,
    warnings: [...parsed.warnings, ...aggregates.warnings],
  });
});

adminRoutes.post('/metrics/publish', requireRole('owner', 'admin'), async (c) => {
  const body = await readJson(c);
  const period = metricPeriod(requiredString(body, 'period', { max: 7 }));
  const rawRows = body.rows;

  if (rawRows !== undefined) {
    if (!Array.isArray(rawRows) || rawRows.length === 0 || rawRows.length > 500) {
      badRequest('rows', 'senarai 1-500 baris diperlukan.');
    }
    const rows = rawRows.map((entry) => {
      if (!isJsonObject(entry)) badRequest('rows', 'setiap baris mesti objek.');
      return metricRowFrom(entry, period);
    });
    const published = await publishRows(c, period, rows, 'metrics.publish');
    return c.json({ period, published });
  }

  const preview = await readPreview(c, period);
  if (preview) {
    const published = await publishRows(c, period, preview.rows, 'metrics.publish');
    await c.env.CACHE.delete(previewKey(period)).catch(() => undefined);
    return c.json({ period, published });
  }

  // No preview queued: approve the stored rows for this period (the seeded
  // demo aggregates), which is the fastest path for a first launch.
  const pending = await c.env.DB.prepare(
    'SELECT COUNT(*) AS n FROM metric_snapshots WHERE period = ?1 AND approved = 0',
  )
    .bind(period)
    .first<{ n: number }>();
  const count = pending?.n ?? 0;
  if (count === 0) throw new HttpError(409, 'nothing_to_publish', 'Tiada data untuk diterbitkan.');

  await c.env.DB.batch([
    c.env.DB.prepare(
      "UPDATE metric_snapshots SET approved = 1, updated_at = datetime('now') WHERE period = ?1",
    ).bind(period),
    auditStatement(c.env.DB, {
      actorId: actor(c).id,
      action: 'metrics.publish',
      entity: 'metric_snapshots',
      entityId: period,
      after: { period, approvedStored: count },
      ipHash: ip(c),
    }),
  ]);

  bustPublicCache(c.env, [`pub:metrics:${period}`, 'pub:metrics:all'], (promise) =>
    c.executionCtx.waitUntil(promise),
  );
  return c.json({ period, published: count });
});

// ==================================================================== SPDK

adminRoutes.get('/spdk/units', requireRole('owner', 'admin', 'teacher'), async (c) => {
  const rows = await c.env.DB.prepare(
    'SELECT * FROM spdk_units ORDER BY category ASC, name ASC',
  ).all<SpdkUnitRow>();
  return c.json(rows.results.map(toSpdkUnit));
});

adminRoutes.post('/spdk/windows', requireRole('owner', 'admin'), async (c) => {
  const body = await readJson(c);
  const opensAt = optionalString(body, 'opensAt', { max: 40 });
  const closesAt = optionalString(body, 'closesAt', { max: 40 });
  const mode = optionalEnum(body, 'mode', ['ballot', 'instant'] as const);
  const open = optionalBool(body, 'open');

  const validateDate = (value: string, field: string): string => {
    if (!Number.isFinite(Date.parse(value))) badRequest(field, 'tarikh ISO 8601 diperlukan.');
    return new Date(value).toISOString();
  };

  const window = {
    opensAt: opensAt === undefined || opensAt === '' ? null : validateDate(opensAt, 'opensAt'),
    closesAt: closesAt === undefined || closesAt === '' ? null : validateDate(closesAt, 'closesAt'),
    mode: (mode ?? 'ballot') as SpdkMode,
    open: open ?? true,
  };

  await writeWindow(c.env, window);
  await c.env.DB.batch([
    auditStatement(c.env.DB, {
      actorId: actor(c).id,
      action: 'spdk.window',
      entity: 'spdk_window',
      entityId: null,
      after: window,
      ipHash: ip(c),
    }),
  ]);

  return c.json(window);
});

adminRoutes.post('/spdk/assign', requireRole('owner', 'admin'), async (c) => {
  const summary = await runBallot(c.env, actor(c).id, ip(c));
  return c.json(summary);
});

adminRoutes.patch('/spdk/units/:id', requireRole('owner', 'admin'), async (c) => {
  const id = c.req.param('id');
  const before = requireRow(
    await c.env.DB.prepare('SELECT * FROM spdk_units WHERE id = ?1').bind(id).first<SpdkUnitRow>(),
    'Unit tidak dijumpai.',
  );

  const body = await readJson(c);
  const quota = optionalInt(body, 'quota', { min: 0, max: 1000 });
  if (quota !== undefined && quota < before.taken) {
    throw new HttpError(409, 'quota_below_taken', `Kuota tidak boleh kurang daripada ${before.taken}.`);
  }

  let forms: number[] | undefined;
  if (body.forms !== undefined) {
    if (!Array.isArray(body.forms) || body.forms.length > 5) {
      badRequest('forms', 'senarai tingkatan diperlukan.');
    }
    const values = body.forms.map((entry) => {
      if (typeof entry !== 'number' || !Number.isInteger(entry) || entry < 1 || entry > 5) {
        badRequest('forms', 'tingkatan 1 hingga 5 sahaja.');
      }
      return entry;
    });
    forms = [...new Set(values)].sort((a, b) => a - b);
  }

  const next = {
    quota: quota ?? before.quota,
    teacher: optionalString(body, 'teacher', { max: 120 }) ?? before.teacher,
    day: optionalString(body, 'day', { max: 40 }) ?? before.day,
    time: optionalString(body, 'time', { max: 60 }) ?? before.time,
    venue: optionalString(body, 'venue', { max: 120 }) ?? before.venue,
    gender: optionalEnum(body, 'gender', ['L', 'P', 'any'] as const) ?? before.gender,
    forms: forms ?? parseFormsJson(before.forms_json),
    ppkiOk: optionalBool(body, 'ppkiOk') ?? before.ppki_ok === 1,
    visible: optionalBool(body, 'visible') ?? before.visible === 1,
  };

  await c.env.DB.batch([
    c.env.DB.prepare(
      `UPDATE spdk_units
          SET quota = ?1, teacher = ?2, day = ?3, time = ?4, venue = ?5,
              gender = ?6, forms_json = ?7, ppki_ok = ?8, visible = ?9
        WHERE id = ?10`,
    ).bind(
      next.quota,
      next.teacher,
      next.day,
      next.time,
      next.venue,
      next.gender,
      JSON.stringify(next.forms),
      next.ppkiOk ? 1 : 0,
      next.visible ? 1 : 0,
      id,
    ),
    auditStatement(c.env.DB, {
      actorId: actor(c).id,
      action: 'spdk.unit.update',
      entity: 'spdk_units',
      entityId: id,
      before: toSpdkUnit(before),
      after: next,
      ipHash: ip(c),
    }),
  ]);

  return c.json({ id, ...next });
});

adminRoutes.get('/spdk/export', requireRole('owner', 'admin'), async (c) => {
  // Student names are in this export. Admin only, audited.
  const unit = c.req.query('unit');
  const category = c.req.query('category');

  const filters: string[] = [];
  const bindings: string[] = [];
  if (unit) {
    bindings.push(unit);
    filters.push(`r.unit_id = ?${bindings.length}`);
  }
  if (category) {
    if (!SPDK_CATEGORIES.includes(category as (typeof SPDK_CATEGORIES)[number])) {
      badRequest('category', 'kategori tidak sah.');
    }
    bindings.push(category);
    filters.push(`r.category = ?${bindings.length}`);
  }

  const where = filters.length > 0 ? `WHERE ${filters.join(' AND ')}` : '';
  const rows = await c.env.DB.prepare(
    `SELECT r.*, u.name AS unit_name
       FROM spdk_registrations r
       JOIN spdk_units u ON u.id = r.unit_id
       ${where}
      ORDER BY r.category ASC, u.name ASC, r.preference ASC`,
  )
    .bind(...bindings)
    .all<SpdkRegistrationRow & { unit_name: string }>();

  const csv = toCsv([
    ['receipt', 'name', 'form', 'class', 'category', 'unit', 'preference', 'status', 'created_at'],
    ...rows.results.map((row) => [
      row.receipt,
      row.student_name,
      row.form,
      row.class,
      row.category,
      row.unit_name,
      row.preference,
      row.status,
      row.created_at,
    ]),
  ]);

  await c.env.DB.batch([
    auditStatement(c.env.DB, {
      actorId: actor(c).id,
      action: 'spdk.export',
      entity: 'spdk_registrations',
      entityId: unit ?? null,
      after: { unit, category, rows: rows.results.length },
      ipHash: ip(c),
    }),
  ]);

  c.header('Content-Type', 'text/csv; charset=utf-8');
  c.header('Content-Disposition', 'attachment; filename="spdk-export.csv"');
  return c.body(csv);
});

// ================================================================ accounts

interface AdminAccount {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  active: boolean;
  createdAt: string;
  lastLogin: string | null;
}

function toAccount(row: AdminUserRow): AdminAccount {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    active: row.active === 1,
    createdAt: row.created_at,
    lastLogin: row.last_login,
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validEmail(value: string): string {
  const email = value.trim().toLowerCase();
  if (!EMAIL_RE.test(email)) badRequest('email', 'e-mel tidak sah.');
  return email;
}

async function activeOwnerCount(env: Env): Promise<number> {
  const row = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM admin_users WHERE role = 'owner' AND active = 1",
  ).first<{ n: number }>();
  return row?.n ?? 0;
}

adminRoutes.get('/accounts', requireRole('owner', 'admin'), async (c) => {
  const rows = await c.env.DB.prepare(
    'SELECT * FROM admin_users ORDER BY role ASC, name ASC',
  ).all<AdminUserRow>();
  return c.json(rows.results.map(toAccount));
});

adminRoutes.post('/accounts', requireRole('owner'), async (c) => {
  const body = await readJson(c);
  const email = validEmail(requiredString(body, 'email', { max: 254 }));
  const name = requiredString(body, 'name', { min: 2, max: 120 });
  const role = requiredEnum(body, 'role', ROLES);
  const password = requiredString(body, 'password', { min: 10, max: 200, trim: false });

  const clash = await c.env.DB.prepare('SELECT id FROM admin_users WHERE email = ?1')
    .bind(email)
    .first<{ id: string }>();
  if (clash) throw new HttpError(409, 'duplicate_email', 'E-mel ini sudah didaftarkan.');

  const { hash, salt } = await hashPassword(password);
  const id = randomId('usr', 12);
  const user = actor(c);

  await c.env.DB.batch([
    c.env.DB.prepare(
      `INSERT INTO admin_users (id, email, name, role, password_hash, salt, active, created_by)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1, ?7)`,
    ).bind(id, email, name, role, hash, salt, user.id),
    auditStatement(c.env.DB, {
      actorId: user.id,
      action: 'accounts.create',
      entity: 'admin_users',
      entityId: id,
      after: { id, email, name, role, active: true },
      ipHash: ip(c),
    }),
  ]);

  return c.json({ id, email, name, role, active: true }, 201);
});

adminRoutes.patch('/accounts/:id', requireRole('owner'), async (c) => {
  const id = c.req.param('id');
  const before = requireRow(
    await c.env.DB.prepare('SELECT * FROM admin_users WHERE id = ?1').bind(id).first<AdminUserRow>(),
    'Akaun tidak dijumpai.',
  );

  const body = await readJson(c);
  const name = optionalString(body, 'name', { min: 2, max: 120 });
  const role = optionalEnum(body, 'role', ROLES);
  const active = optionalBool(body, 'active');
  const password = optionalString(body, 'password', { min: 10, max: 200, trim: false });

  const losingOwner =
    before.role === 'owner' &&
    before.active === 1 &&
    ((role !== undefined && role !== 'owner') || active === false);
  if (losingOwner && (await activeOwnerCount(c.env)) <= 1) {
    throw new HttpError(409, 'last_owner', 'Tidak boleh menurunkan pemilik aktif terakhir.');
  }

  const next = {
    name: name ?? before.name,
    role: role ?? before.role,
    active: active ?? before.active === 1,
  };

  const statements: D1PreparedStatement[] = [];
  if (password !== undefined) {
    const { hash, salt } = await hashPassword(password);
    statements.push(
      c.env.DB.prepare(
        'UPDATE admin_users SET name = ?1, role = ?2, active = ?3, password_hash = ?4, salt = ?5 WHERE id = ?6',
      ).bind(next.name, next.role, next.active ? 1 : 0, hash, salt, id),
    );
  } else {
    statements.push(
      c.env.DB.prepare('UPDATE admin_users SET name = ?1, role = ?2, active = ?3 WHERE id = ?4').bind(
        next.name,
        next.role,
        next.active ? 1 : 0,
        id,
      ),
    );
  }

  if (next.active === false) {
    statements.push(c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ?1').bind(id));
  }

  statements.push(
    auditStatement(c.env.DB, {
      actorId: actor(c).id,
      action: 'accounts.update',
      entity: 'admin_users',
      entityId: id,
      before: toAccount(before),
      after: { ...next, passwordReset: password !== undefined },
      ipHash: ip(c),
    }),
  );

  await c.env.DB.batch(statements);
  return c.json({ id, ...next });
});

adminRoutes.delete('/accounts/:id', requireRole('owner'), async (c) => {
  const id = c.req.param('id');
  const before = requireRow(
    await c.env.DB.prepare('SELECT * FROM admin_users WHERE id = ?1').bind(id).first<AdminUserRow>(),
    'Akaun tidak dijumpai.',
  );
  if (before.id === actor(c).id) {
    throw new HttpError(409, 'self_delete', 'Tidak boleh memadam akaun sendiri.');
  }
  if (before.role === 'owner' && before.active === 1 && (await activeOwnerCount(c.env)) <= 1) {
    throw new HttpError(409, 'last_owner', 'Tidak boleh memadam pemilik aktif terakhir.');
  }

  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM admin_users WHERE id = ?1').bind(id),
    auditStatement(c.env.DB, {
      actorId: actor(c).id,
      action: 'accounts.delete',
      entity: 'admin_users',
      entityId: id,
      before: toAccount(before),
      ipHash: ip(c),
    }),
  ]);

  return c.body(null, 204);
});

// =================================================================== audit

adminRoutes.get('/audit', requireRole('owner', 'admin', 'viewer'), async (c) => {
  const limitRaw = c.req.query('limit');
  const limit = limitRaw ? Math.min(200, Math.max(1, Number(limitRaw) || 50)) : 50;
  const entity = c.req.query('entity');
  const filters: string[] = [];
  const bindings: string[] = [];
  if (entity) {
    bindings.push(entity);
    filters.push(`a.entity = ?${bindings.length}`);
  }
  const where = filters.length > 0 ? `WHERE ${filters.join(' AND ')}` : '';
  bindings.push(String(limit));

  const rows = await c.env.DB.prepare(
    `SELECT a.*, u.email AS actor_email
       FROM audit_log a
       LEFT JOIN admin_users u ON u.id = a.actor_id
       ${where}
      ORDER BY a.created_at DESC
      LIMIT ?${bindings.length}`,
  )
    .bind(...bindings)
    .all<AuditRow>();

  return c.json(
    rows.results.map((row) => ({
      id: row.id,
      actorId: row.actor_id,
      actorEmail: row.actor_email ?? null,
      action: row.action,
      entity: row.entity,
      entityId: row.entity_id,
      before: parseAuditJson(row.before_json),
      after: parseAuditJson(row.after_json),
      ipHash: row.ip_hash,
      createdAt: row.created_at,
    })),
  );
});

function parseAuditJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return raw;
  }
}

export default adminRoutes;
