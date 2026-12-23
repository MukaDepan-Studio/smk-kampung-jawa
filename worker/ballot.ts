/**
 * The ballot: deterministic, quota-respecting, no locks.
 *
 * 1. Load pending registrations.
 * 2. Per category, order by preference, then by a stable hash of the student IC.
 * 3. Assign while `taken < quota`, otherwise waitlist.
 * 4. Write every change in batched D1 transactions.
 *
 * A D1 batch is a single transaction, so nothing interleaves with the write
 * phase. The capacity guard (`taken < quota`) stays on the UPDATE as a belt and
 * braces against a concurrent registration between the SELECT and the batch.
 */
import { sha256Hex } from './crypto';
import { auditStatement } from './db';
import type { SpdkRegistrationRow, SpdkUnitRow } from './db';
import { SPDK_CATEGORIES } from './types';
import type { SpdkCategory, SpdkStatus } from '../src/lib/types';

const BATCH_SIZE = 80;

export interface BallotUnitSummary {
  unitId: string;
  name: string;
  category: SpdkCategory;
  quota: number;
  taken: number;
}

export interface BallotSummary {
  assigned: number;
  waitlisted: number;
  rejected: number;
  pending: number;
  units: BallotUnitSummary[];
}

interface Planned {
  id: string;
  unitId: string;
  status: SpdkStatus;
}

interface MutableUnit {
  id: string;
  category: SpdkCategory;
  name: string;
  quota: number;
  taken: number;
  visible: number;
  forms: number[];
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

function mutableUnit(row: SpdkUnitRow): MutableUnit {
  return {
    id: row.id,
    category: row.category,
    name: row.name,
    quota: row.quota,
    taken: row.taken,
    visible: row.visible,
    forms: parseForms(row.forms_json),
  };
}

/** Stable tiebreak: SHA-256 of the IC hash, compared as hex. */
async function stableKeys(rows: SpdkRegistrationRow[]): Promise<Map<string, string>> {
  const unique = [...new Set(rows.map((row) => row.student_ic_hash))];
  const entries = await Promise.all(
    unique.map(async (hash) => [hash, await sha256Hex(hash)] as const),
  );
  return new Map(entries);
}

export async function runBallot(
  env: Env,
  actorId: string | null,
  ipHash: string | null,
): Promise<BallotSummary> {
  const unitRows = await env.DB.prepare('SELECT * FROM spdk_units').all<SpdkUnitRow>();
  const pendingRows = await env.DB.prepare(
    "SELECT * FROM spdk_registrations WHERE status = 'pending'",
  ).all<SpdkRegistrationRow>();

  const units = new Map<string, MutableUnit>();
  for (const row of unitRows.results) units.set(row.id, mutableUnit(row));

  const registrations = pendingRows.results;
  const keys = await stableKeys(registrations);
  const planned: Planned[] = [];

  for (const category of SPDK_CATEGORIES) {
    const queue = registrations
      .filter((row) => row.category === category)
      .sort((a, b) => {
        if (a.preference !== b.preference) return a.preference - b.preference;
        const keyA = keys.get(a.student_ic_hash) ?? '';
        const keyB = keys.get(b.student_ic_hash) ?? '';
        if (keyA !== keyB) return keyA < keyB ? -1 : 1;
        return a.id < b.id ? -1 : 1;
      });

    for (const registration of queue) {
      const unit = units.get(registration.unit_id);
      if (!unit || unit.visible !== 1) {
        planned.push({ id: registration.id, unitId: registration.unit_id, status: 'rejected' });
        continue;
      }
      if (unit.forms.length > 0 && !unit.forms.includes(registration.form)) {
        planned.push({ id: registration.id, unitId: unit.id, status: 'rejected' });
        continue;
      }
      if (unit.taken < unit.quota) {
        unit.taken += 1;
        planned.push({ id: registration.id, unitId: unit.id, status: 'assigned' });
      } else {
        planned.push({ id: registration.id, unitId: unit.id, status: 'waitlist' });
      }
    }
  }

  const summary = buildSummary(planned, registrations.length, units);

  const statements: D1PreparedStatement[] = [
    auditStatement(env.DB, {
      actorId,
      action: 'spdk.assign',
      entity: 'spdk_units',
      entityId: null,
      after: summary,
      ipHash,
    }),
  ];

  for (const item of planned) {
    if (item.status === 'assigned') {
      statements.push(
        env.DB.prepare('UPDATE spdk_units SET taken = taken + 1 WHERE id = ?1 AND taken < quota').bind(
          item.unitId,
        ),
      );
    }
    statements.push(
      env.DB.prepare(
        "UPDATE spdk_registrations SET status = ?1 WHERE id = ?2 AND status = 'pending'",
      ).bind(item.status, item.id),
    );
  }

  for (let index = 0; index < statements.length; index += BATCH_SIZE) {
    await env.DB.batch(statements.slice(index, index + BATCH_SIZE));
  }

  return summary;
}

function buildSummary(
  planned: Planned[],
  pending: number,
  units: Map<string, MutableUnit>,
): BallotSummary {
  let assigned = 0;
  let waitlisted = 0;
  let rejected = 0;
  for (const item of planned) {
    if (item.status === 'assigned') assigned += 1;
    else if (item.status === 'waitlist') waitlisted += 1;
    else rejected += 1;
  }
  const unitSummaries: BallotUnitSummary[] = [];
  for (const unit of units.values()) {
    unitSummaries.push({
      unitId: unit.id,
      name: unit.name,
      category: unit.category,
      quota: unit.quota,
      taken: unit.taken,
    });
  }
  unitSummaries.sort((a, b) =>
    a.category === b.category ? a.name.localeCompare(b.name) : a.category.localeCompare(b.category),
  );
  return { assigned, waitlisted, rejected, pending, units: unitSummaries };
}
