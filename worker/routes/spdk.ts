/**
 * Public SPDK flow: verify -> register -> status.
 *
 * Privacy: the raw IC is never stored or logged. `student_ic_hash` is
 * HMAC-SHA256(IC_HASH_PEPPER, normalised IC). The receipt is derived from the
 * same pepper, so a repeated submission produces byte-identical receipts and the
 * insert can stay idempotent (`ON CONFLICT DO NOTHING`) with no race.
 */
import { Hono } from 'hono';
import type { Context } from 'hono';
import type { SpdkCategory, SpdkStatus } from '../../src/lib/types';
import { clientIp } from '../config';
import { hashIc, hmacBytes, normalizeIc, randomId, receiptFromBytes, sha256Hex } from '../crypto';
import type { SpdkRegistrationRow, SpdkUnitRow } from '../db';
import { hitLimit } from '../ratelimit';
import { SPDK_CATEGORIES } from '../types';
import type { AppEnv } from '../types';
import { HttpError, badRequest, isJsonObject, readJson, requireArray, requiredEnum, requiredInt, requiredString } from '../validate';
import { isWindowOpen, readWindow } from '../window';

const spdkRoutes = new Hono<AppEnv>();

interface Choice {
  unitId: string;
  category: SpdkCategory;
  preference: 1 | 2 | 3;
}

interface UnitFacts {
  id: string;
  category: SpdkCategory;
  name: string;
  quota: number;
  taken: number;
  gender: 'L' | 'P' | 'any';
  forms: number[];
  visible: number;
}

// ------------------------------------------------------------------ identity

function isValidIc(normalized: string): boolean {
  if (!/^\d{12}$/.test(normalized)) return false;
  const month = Number(normalized.slice(2, 4));
  const day = Number(normalized.slice(4, 6));
  return month >= 1 && month <= 12 && day >= 1 && day <= 31;
}

function birthYearFromIc(normalized: string): number {
  const yy = Number(normalized.slice(0, 2));
  const currentYear = new Date().getFullYear();
  const year = 2000 + yy;
  return year > currentYear ? 1900 + yy : year;
}

/** Form 1..5 from the IC birth year. Clamped so an odd IC still returns a form. */
export function formFromIc(normalized: string): number {
  const currentYear = new Date().getFullYear();
  const form = currentYear - birthYearFromIc(normalized) - 12;
  return Math.min(5, Math.max(1, form));
}

/** Malaysian IC: the final digit is odd for male, even for female. */
function genderFromIc(normalized: string): 'L' | 'P' {
  const last = Number(normalized.slice(-1));
  return last % 2 === 1 ? 'L' : 'P';
}

async function receiptFor(pepper: string, icHash: string, unitId: string): Promise<string> {
  return receiptFromBytes(await hmacBytes(pepper, `receipt:${icHash}:${unitId}`));
}

function parseForms(raw: string): number[] {
  try {
    const value = JSON.parse(raw) as unknown;
    return Array.isArray(value)
      ? value.filter((item): item is number => typeof item === 'number' && Number.isInteger(item))
      : [];
  } catch {
    return [];
  }
}

// -------------------------------------------------------------------- limits

async function enforceLimit(
  c: Context<AppEnv>,
  scope: string,
  limit: number,
  windowSeconds: number,
): Promise<void> {
  const ip = clientIp(c.req.raw.headers);
  const key = `rl:${scope}:${await sha256Hex(ip)}`;
  const wait = await hitLimit(c.env, key, limit, windowSeconds);
  if (wait !== null) {
    c.header('Retry-After', String(wait));
    throw new HttpError(429, 'rate_limited', 'Terlalu banyak permintaan. Cuba sebentar lagi.');
  }
}

// ------------------------------------------------------------------- handlers

spdkRoutes.post('/verify', async (c) => {
  await enforceLimit(c, 'spdk:verify', 30, 60);

  const body = await readJson(c);
  const ic = normalizeIc(requiredString(body, 'ic', { max: 32 }));
  const name = requiredString(body, 'name', { min: 2, max: 120 });
  const className = requiredString(body, 'class', { max: 40 });

  if (!isValidIc(ic)) {
    // No roster table exists in the contract: the IC is validated structurally
    // and the form is derived from the birth date.
    throw new HttpError(404, 'student_not_found', 'Murid tidak dijumpai untuk nombor IC ini.');
  }

  return c.json({
    student: {
      name,
      class: className,
      form: formFromIc(ic),
      gender: genderFromIc(ic),
    },
  });
});

spdkRoutes.post('/register', async (c) => {
  await enforceLimit(c, 'spdk:register', 20, 600);

  const body = await readJson(c);
  const ic = normalizeIc(requiredString(body, 'ic', { max: 32 }));
  const name = requiredString(body, 'name', { min: 2, max: 120 });
  const className = requiredString(body, 'class', { max: 40 });

  if (!isValidIc(ic)) {
    throw new HttpError(404, 'student_not_found', 'Murid tidak dijumpai untuk nombor IC ini.');
  }

  const choices = parseChoices(body);
  const form = formFromIc(ic);
  const gender = genderFromIc(ic);

  const window = await readWindow(c.env);
  if (!isWindowOpen(window)) {
    throw new HttpError(403, 'registration_closed', 'Pendaftaran SPDK telah ditutup.');
  }

  const pepper = c.env.IC_HASH_PEPPER;
  if (!pepper || pepper.length < 16) {
    throw new HttpError(500, 'not_configured', 'IC_HASH_PEPPER belum ditetapkan.');
  }
  const icHash = await hashIc(pepper, ic);

  const units = await loadUnits(c.env, choices);
  assertEligible(choices, units, form, gender);

  const mode = window.mode;
  const inserts = await Promise.all(
    choices.map(async (choice) => ({
      choice,
      receipt: await receiptFor(pepper, icHash, choice.unitId),
      id: randomId('reg', 10),
    })),
  );

  if (mode === 'instant') {
    for (const item of inserts) {
      await registerInstant(c.env, {
        id: item.id,
        receipt: item.receipt,
        icHash,
        name,
        form,
        className,
        choice: item.choice,
      });
    }
  } else {
    const statements = inserts.map((item) =>
      c.env.DB.prepare(
        `INSERT INTO spdk_registrations
           (id, student_ic_hash, student_name, form, class, unit_id, category, preference, status, receipt)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'pending', ?9)
         ON CONFLICT DO NOTHING`,
      ).bind(
        item.id,
        icHash,
        name,
        form,
        className,
        item.choice.unitId,
        item.choice.category,
        item.choice.preference,
        item.receipt,
      ),
    );
    await c.env.DB.batch(statements);
  }

  const ordered = [...inserts].sort(
    (a, b) => a.choice.preference - b.choice.preference || a.choice.unitId.localeCompare(b.choice.unitId),
  );
  const first = ordered[0];
  if (!first) {
    throw new HttpError(500, 'internal_error', 'Pendaftaran tidak dapat diproses.');
  }

  return c.json({ receipt: first.receipt });
});

spdkRoutes.get('/status/:receipt', async (c) => {
  await enforceLimit(c, 'spdk:status', 60, 60);

  const receipt = (c.req.param('receipt') ?? '').trim().toUpperCase();
  if (!/^[A-Z2-7]{4}(-[A-Z2-7]{4}){3}$/.test(receipt)) {
    throw new HttpError(404, 'not_found', 'Resit tidak dijumpai.');
  }

  const head = await c.env.DB.prepare('SELECT * FROM spdk_registrations WHERE receipt = ?1')
    .bind(receipt)
    .first<SpdkRegistrationRow>();
  if (!head) {
    throw new HttpError(404, 'not_found', 'Resit tidak dijumpai.');
  }

  const rows = await c.env.DB.prepare(
    `SELECT r.*, u.name AS unit_name
       FROM spdk_registrations r
       JOIN spdk_units u ON u.id = r.unit_id
      WHERE r.student_ic_hash = ?1
      ORDER BY r.category ASC, r.preference ASC`,
  )
    .bind(head.student_ic_hash)
    .all<SpdkRegistrationRow & { unit_name: string }>();

  return c.json({
    status: head.status,
    units: rows.results.map((row) => ({
      unitId: row.unit_id,
      name: row.unit_name,
      category: row.category,
      preference: row.preference,
      status: row.status,
    })),
  });
});

// -------------------------------------------------------------------- helpers

function parseChoices(body: Record<string, unknown>): Choice[] {
  const raw = requireArray(body, 'choices', 3);
  const seenUnits = new Set<string>();
  const seenSlots = new Set<string>();

  return raw.map((entry, index) => {
    if (!isJsonObject(entry)) badRequest(`choices[${index}]`, 'objek diperlukan.');

    const unitId = requiredString(entry, 'unitId', { max: 80 });
    const category = requiredEnum(entry, 'category', SPDK_CATEGORIES);
    const preference = requiredInt(entry, 'preference', { min: 1, max: 3 });
    if (preference !== 1 && preference !== 2 && preference !== 3) {
      badRequest(`choices[${index}].preference`, 'mesti 1, 2 atau 3.');
    }

    if (seenUnits.has(unitId)) badRequest('choices', 'unit yang sama tidak boleh diulang.');
    seenUnits.add(unitId);

    const slot = `${category}:${preference}`;
    if (seenSlots.has(slot)) badRequest('choices', 'keutamaan bertindih dalam kategori yang sama.');
    seenSlots.add(slot);

    return { unitId, category, preference };
  });
}

async function loadUnits(env: Env, choices: Choice[]): Promise<Map<string, UnitFacts>> {
  const placeholders = choices.map((_, index) => `?${index + 1}`).join(', ');
  const rows = await env.DB.prepare(`SELECT * FROM spdk_units WHERE id IN (${placeholders})`)
    .bind(...choices.map((choice) => choice.unitId))
    .all<SpdkUnitRow>();

  const units = new Map<string, UnitFacts>();
  for (const row of rows.results) {
    units.set(row.id, {
      id: row.id,
      category: row.category,
      name: row.name,
      quota: row.quota,
      taken: row.taken,
      gender: row.gender,
      forms: parseForms(row.forms_json),
      visible: row.visible,
    });
  }
  return units;
}

function assertEligible(
  choices: Choice[],
  units: Map<string, UnitFacts>,
  form: number,
  gender: 'L' | 'P',
): void {
  for (const choice of choices) {
    const unit = units.get(choice.unitId);
    if (!unit) throw new HttpError(404, 'unit_not_found', 'Unit tidak dijumpai.');
    if (unit.visible !== 1) throw new HttpError(409, 'unit_closed', 'Unit tidak dibuka.');
    if (unit.category !== choice.category) {
      badRequest('choices', 'kategori unit tidak sepadan.');
    }
    if (unit.forms.length > 0 && !unit.forms.includes(form)) {
      throw new HttpError(409, 'not_eligible', `${unit.name} tidak terbuka untuk Tingkatan ${form}.`);
    }
    if (unit.gender !== 'any' && unit.gender !== gender) {
      throw new HttpError(409, 'not_eligible', `${unit.name} tidak terbuka untuk jantina ini.`);
    }
  }
}

interface InstantInsert {
  id: string;
  receipt: string;
  icHash: string;
  name: string;
  form: number;
  className: string;
  choice: Choice;
}

/**
 * Instant mode: insert first (idempotent), then try to consume a slot. A full
 * unit becomes `waitlist`, never over quota.
 */
async function registerInstant(env: Env, input: InstantInsert): Promise<void> {
  const insert = await env.DB.prepare(
    `INSERT INTO spdk_registrations
       (id, student_ic_hash, student_name, form, class, unit_id, category, preference, status, receipt)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'pending', ?9)
     ON CONFLICT DO NOTHING`,
  )
    .bind(
      input.id,
      input.icHash,
      input.name,
      input.form,
      input.className,
      input.choice.unitId,
      input.choice.category,
      input.choice.preference,
      input.receipt,
    )
    .run();

  if (insert.meta.changes === 0) return;

  const slot = await env.DB.prepare(
    'UPDATE spdk_units SET taken = taken + 1 WHERE id = ?1 AND taken < quota AND visible = 1 RETURNING taken',
  )
    .bind(input.choice.unitId)
    .all<{ taken: number }>();

  const status: SpdkStatus = slot.results.length > 0 ? 'assigned' : 'waitlist';
  await env.DB.prepare('UPDATE spdk_registrations SET status = ?1 WHERE receipt = ?2')
    .bind(status, input.receipt)
    .run();
}

export default spdkRoutes;
