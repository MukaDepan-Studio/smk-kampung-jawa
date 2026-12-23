import type {
  ColumnKind,
  ColumnMeta,
  ColumnRole,
  DerivedStats,
  FileKind,
  Thresholds,
} from './types';
import { DEFAULT_GROUP_ROLES, identifyColumn, inferKindFromValues } from './roles';
import { ageOn, cleanCell, normalizeIc, normalizeKey, parseDate, parseNumber } from './text';

/**
 * Columnar table used inside the worker. Every column stores a dictionary of
 * distinct values plus an Int32Array of codes; low-cardinality strings are
 * therefore interned once and rows are just integers. Numeric, income and date
 * columns also carry a Float64Array keyed by code.
 */

export interface Column {
  meta: ColumnMeta;
  dict: string[];
  codes: Int32Array;
  numeric: Float64Array | null;
  /** value → code, built once for equality filtering. */
  codeOf: Map<string, number>;
}

export interface Table {
  columns: Column[];
  rowCount: number;
  fileType: FileKind;
  sheetName: string;
  meta: string[];
  headerRow: number;
  fileName: string;
  bytes: number;
  parseMs: number;
  buildMs: number;
  thresholds: Thresholds;
  referenceDate: string;
}

interface BuildInput {
  rows: string[][];
  headerRow: number;
  fileType: FileKind;
  sheetName: string;
  fileName: string;
  bytes: number;
  parseMs: number;
  meta: string[];
  thresholds: Thresholds;
  referenceDate: string;
}

function buildNumeric(dict: string[], kind: ColumnKind): Float64Array | null {
  if (kind !== 'number' && kind !== 'income' && kind !== 'date') return null;
  const numeric = new Float64Array(dict.length);
  for (let i = 0; i < dict.length; i += 1) {
    const value = kind === 'date' ? parseDate(dict[i]) : parseNumber(dict[i]);
    numeric[i] = value === null ? Number.NaN : value;
  }
  return numeric;
}

function topValuesFor(dict: string[], counts: Int32Array, sensitive: boolean): string[] {
  if (sensitive || dict.length === 0 || dict.length > 40) return [];
  const order = Array.from({ length: dict.length }, (_, i) => i);
  order.sort((a, b) => counts[b] - counts[a] || dict[a].localeCompare(dict[b], 'ms'));
  return order.slice(0, 40).map((i) => dict[i]);
}

/** Build one column from a plain array of trimmed string values. */
function columnFromValues(
  index: number,
  label: string,
  role: ColumnRole | null,
  kind: ColumnKind,
  sensitive: boolean,
  derived: boolean,
  values: string[],
): Column {
  const dict: string[] = [];
  const codeOf = new Map<string, number>();
  const codes = new Int32Array(values.length).fill(-1);
  const counts: number[] = [];

  for (let i = 0; i < values.length; i += 1) {
    const value = values[i];
    if (!value) continue;
    let code = codeOf.get(value);
    if (code === undefined) {
      code = dict.length;
      dict.push(value);
      codeOf.set(value, code);
      counts.push(0);
    }
    codes[i] = code;
    counts[code] += 1;
  }

  const countArray = Int32Array.from(counts);
  const meta: ColumnMeta = {
    index,
    label,
    key: normalizeKey(label),
    kind,
    role,
    sensitive,
    derived,
    cardinality: dict.length,
    topValues: topValuesFor(dict, countArray, sensitive),
  };

  return { meta, dict, codes, numeric: buildNumeric(dict, kind), codeOf };
}

function sourceColumn(columns: Column[], role: ColumnRole): Column | null {
  return columns.find((c) => c.meta.role === role) ?? null;
}

/** Replace a derived column in place so column indexes never shift. */
function rewriteColumn(column: Column, values: string[]): void {
  const rebuilt = columnFromValues(
    column.meta.index,
    column.meta.label,
    column.meta.role,
    column.meta.kind,
    column.meta.sensitive,
    true,
    values,
  );
  column.dict = rebuilt.dict;
  column.codes = rebuilt.codes;
  column.numeric = rebuilt.numeric;
  column.codeOf = rebuilt.codeOf;
  column.meta = rebuilt.meta;
}

function incomeValues(table: Table): { household: string[]; groups: string[]; unknown: number; partial: number } {
  const rowCount = table.rowCount;
  const first = sourceColumn(table.columns, 'income1');
  const second = sourceColumn(table.columns, 'income2');
  const household: string[] = new Array<string>(rowCount).fill('');
  const groups: string[] = new Array<string>(rowCount).fill('');
  let unknown = 0;
  let partial = 0;

  for (let i = 0; i < rowCount; i += 1) {
    const v1 = first && first.codes[i] >= 0 ? parseNumber(first.dict[first.codes[i]]) : null;
    const v2 = second && second.codes[i] >= 0 ? parseNumber(second.dict[second.codes[i]]) : null;

    if (v1 === null && v2 === null) {
      groups[i] = 'Tiada data';
      unknown += 1;
      continue;
    }
    if (v1 === null || v2 === null) partial += 1;
    const total = (v1 ?? 0) + (v2 ?? 0);
    household[i] = String(total);
    if (total < table.thresholds.b40) groups[i] = 'B40';
    else if (total < table.thresholds.t20) groups[i] = 'M40';
    else groups[i] = 'T20';
  }

  return { household, groups, unknown, partial };
}

function guardianIndex(table: Table): {
  counts: Map<string, number>;
  perRow: Array<{ first: string; second: string }>;
} {
  const rowCount = table.rowCount;
  const first = sourceColumn(table.columns, 'guardianIc1');
  const second = sourceColumn(table.columns, 'guardianIc2');
  const perRow: Array<{ first: string; second: string }> = new Array(rowCount);
  const counts = new Map<string, number>();

  for (let i = 0; i < rowCount; i += 1) {
    const g1 = first && first.codes[i] >= 0 ? normalizeIc(first.dict[first.codes[i]]) : '';
    const g2 = second && second.codes[i] >= 0 ? normalizeIc(second.dict[second.codes[i]]) : '';
    perRow[i] = { first: g1, second: g2 };
    if (g1) counts.set(g1, (counts.get(g1) ?? 0) + 1);
    if (g2 && g2 !== g1) counts.set(g2, (counts.get(g2) ?? 0) + 1);
  }
  return { counts, perRow };
}

function icGenderMismatches(table: Table, mask: Uint8Array | null): number {
  const icColumn = sourceColumn(table.columns, 'ic');
  const genderColumn = sourceColumn(table.columns, 'gender');
  if (!icColumn || !genderColumn) return 0;
  let mismatches = 0;
  for (let i = 0; i < table.rowCount; i += 1) {
    if (mask && !mask[i]) continue;
    const icCode = icColumn.codes[i];
    const genderCode = genderColumn.codes[i];
    if (icCode < 0 || genderCode < 0) continue;
    const digits = normalizeIc(icColumn.dict[icCode]).replace(/\D/g, '');
    if (digits.length !== 12) continue;
    const last = Number(digits[11]);
    if (Number.isNaN(last)) continue;
    const gender = normalizeKey(genderColumn.dict[genderCode]);
    const male = gender === 'L' || gender === 'LELAKI' || gender === 'MALE' || gender === 'M';
    const female = gender === 'P' || gender === 'PEREMPUAN' || gender === 'FEMALE' || gender === 'F';
    if (!male && !female) continue;
    const icIsMale = last % 2 === 1;
    if (icIsMale !== male) mismatches += 1;
  }
  return mismatches;
}

/**
 * Derived statistics for the rows in `mask` (all rows when mask is null), so
 * guardian counts and B40 figures always respect the active filters.
 */
export function computeStats(table: Table, mask: Uint8Array | null): DerivedStats {
  const first = sourceColumn(table.columns, 'income1');
  const second = sourceColumn(table.columns, 'income2');
  let incomeUnknown = 0;
  let incomePartial = 0;

  if (first) {
    for (let i = 0; i < table.rowCount; i += 1) {
      if (mask && !mask[i]) continue;
      const v1 = first.codes[i] >= 0 ? parseNumber(first.dict[first.codes[i]]) : null;
      const v2 = second && second.codes[i] >= 0 ? parseNumber(second.dict[second.codes[i]]) : null;
      if (v1 === null && v2 === null) incomeUnknown += 1;
      else if (v1 === null || v2 === null) incomePartial += 1;
    }
  }

  const groupColumn = sourceColumn(table.columns, 'incomeGroup');
  let b40 = 0;
  let m40 = 0;
  let t20 = 0;
  if (groupColumn) {
    for (let i = 0; i < table.rowCount; i += 1) {
      if (mask && !mask[i]) continue;
      const code = groupColumn.codes[i];
      if (code < 0) continue;
      const value = groupColumn.dict[code];
      if (value === 'B40') b40 += 1;
      else if (value === 'M40') m40 += 1;
      else if (value === 'T20') t20 += 1;
    }
  }

  const guardian = guardianIndex(table);
  const guardianCounts = new Map<string, number>();
  let studentsWithoutGuardianIc = 0;
  for (let i = 0; i < table.rowCount; i += 1) {
    if (mask && !mask[i]) continue;
    const { first: g1, second: g2 } = guardian.perRow[i];
    if (!g1 && !g2) studentsWithoutGuardianIc += 1;
    if (g1) guardianCounts.set(g1, (guardianCounts.get(g1) ?? 0) + 1);
    if (g2 && g2 !== g1) guardianCounts.set(g2, (guardianCounts.get(g2) ?? 0) + 1);
  }

  let guardiansWithTwoPlus = 0;
  let guardiansWithThreePlus = 0;
  guardianCounts.forEach((count) => {
    if (count >= 2) guardiansWithTwoPlus += 1;
    if (count >= 3) guardiansWithThreePlus += 1;
  });

  const ageColumn = sourceColumn(table.columns, 'age');
  let ageMissing = 0;
  if (ageColumn) {
    for (let i = 0; i < table.rowCount; i += 1) {
      if (mask && !mask[i]) continue;
      if (ageColumn.codes[i] < 0) ageMissing += 1;
    }
  }

  return {
    uniqueGuardians: guardianCounts.size,
    studentsWithoutGuardianIc,
    guardiansWithTwoPlus,
    guardiansWithThreePlus,
    incomeUnknown,
    incomePartial,
    b40,
    m40,
    t20,
    icGenderMismatch: icGenderMismatches(table, mask),
    ageMissing,
  };
}

/**
 * Rebuild every derived column for the current thresholds and reference date,
 * then return the summary statistics shown next to the results.
 */
export function refreshDerived(table: Table): DerivedStats {
  const rowCount = table.rowCount;
  const referenceMs = parseDate(table.referenceDate) ?? Date.now();
  const ageReference = referenceMs;

  // B40 / M40 / T20 + household income
  const income = incomeValues(table);
  const groupColumn = sourceColumn(table.columns, 'incomeGroup');
  if (groupColumn) rewriteColumn(groupColumn, income.groups);
  const householdColumn = sourceColumn(table.columns, 'householdIncome');
  if (householdColumn) rewriteColumn(householdColumn, income.household);

  // Age as of the reference date
  const birthColumn = sourceColumn(table.columns, 'birthDate');
  const ageColumn = sourceColumn(table.columns, 'age');
  const ageValues: string[] = new Array<string>(rowCount).fill('');
  if (birthColumn) {
    for (let i = 0; i < rowCount; i += 1) {
      const code = birthColumn.codes[i];
      if (code < 0) continue;
      const birth = parseDate(birthColumn.dict[code]);
      if (birth === null) continue;
      const age = ageOn(birth, ageReference);
      if (age !== null) ageValues[i] = String(age);
    }
  }
  if (ageColumn) rewriteColumn(ageColumn, ageValues);

  // Sibling count from the two guardian IC columns
  const guardian = guardianIndex(table);
  const siblingsColumn = sourceColumn(table.columns, 'siblings');
  if (siblingsColumn) {
    const values: string[] = new Array<string>(rowCount).fill('');
    for (let i = 0; i < rowCount; i += 1) {
      const { first, second } = guardian.perRow[i];
      const a = first ? guardian.counts.get(first) ?? 0 : 0;
      const b = second ? guardian.counts.get(second) ?? 0 : 0;
      const count = Math.max(a, b);
      if (count > 0) values[i] = String(count);
    }
    rewriteColumn(siblingsColumn, values);
  }

  return computeStats(table, null);
}

function addDerivedColumns(columns: Column[], rowCount: number, fileType: FileKind): void {
  if (fileType === 'teacher') return;
  const has = (role: ColumnRole) => columns.some((c) => c.meta.role === role);
  const empty = new Array<string>(rowCount).fill('');
  const nextIndex = () => columns.length;

  if (has('income1')) {
    columns.push(columnFromValues(nextIndex(), 'Pendapatan isi rumah (RM)', 'householdIncome', 'number', false, true, empty));
    columns.push(columnFromValues(nextIndex(), 'B40 / M40 / T20', 'incomeGroup', 'text', false, true, empty));
  }
  if (has('birthDate')) {
    columns.push(columnFromValues(nextIndex(), 'Umur pada tarikh rujukan', 'age', 'number', false, true, empty));
  }
  if (has('guardianIc1')) {
    columns.push(
      columnFromValues(nextIndex(), 'Bilangan anak dalam fail', 'siblings', 'number', false, true, empty),
    );
  }
}

export function buildTable(input: BuildInput): Table {
  const { rows, headerRow } = input;
  const headerCells = rows[headerRow] ?? [];
  const dataRows = rows.slice(headerRow + 1).filter((row) => row.some((cell) => cell.trim() !== ''));
  const rowCount = dataRows.length;

  const labels: string[] = [];
  const seen = new Map<string, number>();
  for (let i = 0; i < headerCells.length; i += 1) {
    const raw = cleanCell(headerCells[i]);
    if (!raw) {
      labels.push('');
      continue;
    }
    const count = (seen.get(raw) ?? 0) + 1;
    seen.set(raw, count);
    labels.push(count === 1 ? raw : `${raw} (${count})`);
  }

  const columns: Column[] = [];
  for (let i = 0; i < labels.length; i += 1) {
    const label = labels[i];
    if (!label) continue;
    const identity = identifyColumn(label);
    const values: string[] = new Array<string>(rowCount).fill('');
    for (let r = 0; r < rowCount; r += 1) values[r] = cleanCell(dataRows[r]?.[i] ?? '');

    let kind = identity.kind;
    if (kind === 'text' && identity.role === null) {
      const sample = values.filter((v) => v !== '').slice(0, 200);
      kind = inferKindFromValues(sample);
    }

    columns.push(columnFromValues(columns.length, label, identity.role, kind, identity.sensitive, false, values));
  }

  addDerivedColumns(columns, rowCount, input.fileType);

  const table: Table = {
    columns,
    rowCount,
    fileType: input.fileType,
    sheetName: input.sheetName,
    meta: input.meta,
    headerRow,
    fileName: input.fileName,
    bytes: input.bytes,
    parseMs: input.parseMs,
    buildMs: 0,
    thresholds: input.thresholds,
    referenceDate: input.referenceDate,
  };

  refreshDerived(table);
  return table;
}

export function defaultGroupBy(table: Table): number {
  for (const role of DEFAULT_GROUP_ROLES) {
    const column = sourceColumn(table.columns, role);
    if (column && column.meta.cardinality > 1 && column.meta.cardinality <= 200) return column.meta.index;
  }
  const fallback = table.columns.find(
    (c) => !c.meta.sensitive && c.meta.cardinality > 1 && c.meta.cardinality <= 60,
  );
  return fallback ? fallback.meta.index : 0;
}

/** Non-sensitive text used when copying a BM summary sentence. */
export function describeFile(table: Table): string {
  if (table.fileType === 'student') return 'Senarai murid';
  if (table.fileType === 'teacher') return 'Senarai guru (eOperasi)';
  return 'Fail umum';
}
