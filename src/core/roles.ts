import type { ColumnKind, ColumnRole } from './types';
import { normalizeKey } from './text';

export interface ColumnIdentity {
  role: ColumnRole | null;
  kind: ColumnKind;
  sensitive: boolean;
}

const SENSITIVE_ROLES = new Set<ColumnRole>(['ic', 'guardianIc1', 'guardianIc2', 'phone', 'address', 'bank', 'okuReg']);

const EXACT_ROLES: Record<string, ColumnRole> = {
  IDMURID: 'studentId',
  IDPELAJAR: 'studentId',
  NAMAMURID: 'name',
  NAMA: 'name',
  NAMAPENUH: 'name',
  NOPENGENALAN: 'ic',
  NOKADPENGENALAN: 'ic',
  NOKADPENGENALANMURID: 'ic',
  NOKPPELAJAR: 'ic',
  NOPENGENALANPENJAGA1: 'guardianIc1',
  NOPENGENALANPENJAGA2: 'guardianIc2',
  NOKPPENJAGA1: 'guardianIc1',
  NOKPPENJAGA2: 'guardianIc2',
  KPUTAMA: 'ic',
  TARIKHLAHIR: 'birthDate',
  TAHUNTINGKATAN: 'form',
  TINGKATAN: 'form',
  DARJAH: 'form',
  NAMAKELAS: 'class',
  KELAS: 'class',
  JANTINA: 'gender',
  GENDER: 'gender',
  KAUM: 'race',
  BANGSA: 'race',
  AGAMA: 'religion',
  STATUSPENGAJIAN: 'status',
  STATUSMURID: 'status',
  STATUSOKU: 'okuStatus',
  NOPENDAFTARANOKU: 'okuReg',
  NOPENDAFTARANOKUOKU: 'okuReg',
  PENDAPATANPENJAGA1: 'income1',
  PENDAPATANPENJAGA2: 'income2',
  PENDAPATAN: 'income1',
  PENDAPATANISIRUMAH: 'income1',
  PENDAPATANIBUBAPA: 'income1',
  NOTELEFON: 'phone',
  NOTELEFONBIMBIT: 'phone',
  NOTELBIMBIT: 'phone',
  TELEFON: 'phone',
  NOTELEFONPENJAGA: 'phone',
  ALAMAT: 'address',
  ALAMATSURAT: 'address',
  NOAKAUNBANK: 'bank',
  AKAUNBANK: 'bank',
};

function containsAny(key: string, needles: string[]): boolean {
  return needles.some((n) => key.includes(n));
}

/**
 * Map a normalised header to a semantic role. Exact matches win; the
 * contains-checks afterwards catch KPM's long fused variants
 * (e.g. `PENDAPATAN PENJAGA 1 (RM)` or `NO. TELEFON BIMBIT PENJAGA`).
 */
export function identifyColumn(rawLabel: string): ColumnIdentity {
  const key = normalizeKey(rawLabel);

  const exact = EXACT_ROLES[key];
  if (exact) return withKind(exact);

  if (containsAny(key, ['PENDAFTARANOKU', 'NOOKU', 'NOKADOKU'])) return withKind('okuReg');
  if (containsAny(key, ['STATUSOKU'])) return withKind('okuStatus');
  if (containsAny(key, ['PENGENALANPENJAGA1', 'KPPENJAGA1', 'PENJAGAPERTAMA'])) return withKind('guardianIc1');
  if (containsAny(key, ['PENGENALANPENJAGA2', 'KPPENJAGA2', 'PENJAGAKEDUA'])) return withKind('guardianIc2');
  if (containsAny(key, ['PENDAPATANPENJAGA1', 'PENDAPATANPENJAGAPERTAMA'])) return withKind('income1');
  if (containsAny(key, ['PENDAPATANPENJAGA2', 'PENDAPATANPENJAGAKEDUA'])) return withKind('income2');
  if (containsAny(key, ['PENDAPATAN', 'INCOME'])) return withKind('income1');
  if (containsAny(key, ['ALAMAT', 'ADDRESS'])) return withKind('address');
  if (containsAny(key, ['AKAUNBANK', 'NOAKAUN', 'BANKACCOUNT', 'BANK'])) return withKind('bank');
  if (containsAny(key, ['TELEFON', 'TELBIMBIT', 'HANDPHONE', 'PHONE', 'WHATSAPP'])) return withKind('phone');
  if (key === 'HP' || key.endsWith('TEL')) return withKind('phone');
  if (containsAny(key, ['TARIKHLAHIR', 'BIRTHDATE', 'DOB'])) return withKind('birthDate');
  if (containsAny(key, ['KADPENGENALAN', 'NOKP', 'NOPENGENALAN', 'IDENTITYNUMBER', 'NOKAD'])) {
    return withKind('ic');
  }
  if (containsAny(key, ['JANTINA', 'GENDER'])) return withKind('gender');
  if (containsAny(key, ['AGAMA', 'RELIGION'])) return withKind('religion');
  if (containsAny(key, ['KAUM', 'BANGSA', 'ETNIK', 'RACE'])) return withKind('race');
  if (containsAny(key, ['TAHUNTINGKATAN', 'TINGKATAN', 'FORMLEVEL'])) return withKind('form');
  if (containsAny(key, ['NAMAKELAS', 'KELAS'])) return withKind('class');
  if (containsAny(key, ['STATUSPENGAJIAN', 'STATUSMURID'])) return withKind('status');
  if (key === 'TAHUN') return withKind('form');
  if (containsAny(key, ['NAMAMURID', 'NAMAPELAJAR'])) return withKind('name');
  if (key === 'NAMA' || key === 'NAMAPENUH' || containsAny(key, ['NAMATOKOH', 'NAMAWARGHA'])) return withKind('name');
  if (containsAny(key, ['IDMURID', 'IDPELAJAR', 'ANGKAGILIRAN'])) return withKind('studentId');
  if (containsAny(key, ['TARIKH', 'TARIKHDANMASA']) || key === 'DATE') {
    return { role: null, kind: 'date', sensitive: false };
  }

  return { role: null, kind: 'text', sensitive: false };
}

function withKind(role: ColumnRole): ColumnIdentity {
  let kind: ColumnKind = 'text';
  if (role === 'ic' || role === 'guardianIc1' || role === 'guardianIc2') kind = 'ic';
  else if (role === 'phone') kind = 'phone';
  else if (role === 'income1' || role === 'income2') kind = 'income';
  else if (role === 'birthDate') kind = 'date';
  else if (role === 'age' || role === 'siblings' || role === 'householdIncome') kind = 'number';
  return { role, kind, sensitive: SENSITIVE_ROLES.has(role) };
}

/** Columns preferred for the first summary table, in order. */
export const DEFAULT_GROUP_ROLES: ColumnRole[] = [
  'form',
  'gender',
  'religion',
  'race',
  'incomeGroup',
  'class',
  'status',
  'okuStatus',
];

/** Order used when deciding whether a raw column is mostly numeric. */
export function inferKindFromValues(samples: string[]): ColumnKind {
  if (samples.length === 0) return 'text';
  let numeric = 0;
  let dates = 0;
  for (const sample of samples) {
    if (!sample) continue;
    const cleaned = sample.replace(/[,\s]/g, '').replace(/^RM/i, '');
    if (cleaned && !Number.isNaN(Number(cleaned))) numeric += 1;
    else if (/^\d{1,4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(sample.trim())) dates += 1;
  }
  if (dates / samples.length > 0.7) return 'date';
  if (numeric / samples.length > 0.9) return 'number';
  return 'text';
}
