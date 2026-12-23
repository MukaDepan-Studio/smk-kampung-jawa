import type { FilterRule, GroupRow, PreviewData, QueryResult, EngineQuery } from './types';
import type { Column, Table } from './table';
import { computeStats } from './table';
import { maskValue } from './mask';
import { normalizeIc, parseDate, parseNumber } from './text';

/** AND/OR filtering over the columnar table, plus the summary + preview. */

const PREVIEW_ROWS = 50;
const MAX_GROUPS = 100;

function lowerDict(column: Column): string[] {
  return column.dict.map((value) => value.toLocaleLowerCase('ms'));
}

function findCode(column: Column, value: string): number {
  const exact = column.codeOf.get(value);
  if (exact !== undefined) return exact;
  if (column.meta.kind === 'ic') {
    const needle = normalizeIc(value);
    for (let i = 0; i < column.dict.length; i += 1) {
      if (normalizeIc(column.dict[i]) === needle) return i;
    }
  }
  const needle = value.toLocaleLowerCase('ms');
  for (let i = 0; i < column.dict.length; i += 1) {
    if (column.dict[i].toLocaleLowerCase('ms') === needle) return i;
  }
  return -1;
}

function validRule(rule: FilterRule, columns: Column[]): boolean {
  const column = columns[rule.column];
  if (!column) return false;
  if (rule.op === 'empty' || rule.op === 'notEmpty') return true;
  return rule.value.trim() !== '';
}

/** Uint8Array with 1 for every row that passes the query. */
export function matchesFor(table: Table, query: EngineQuery): Uint8Array {
  const rowCount = table.rowCount;
  const rules = query.rules.filter((rule) => validRule(rule, table.columns));
  if (rules.length === 0) return new Uint8Array(rowCount).fill(1);

  let mask: Uint8Array | null = null;
  for (const rule of rules) {
    const ruleMask = evalRule(table.columns[rule.column], rule, rowCount);
    if (mask === null) {
      mask = ruleMask;
      continue;
    }
    if (query.conjunction === 'and') {
      for (let i = 0; i < rowCount; i += 1) mask[i] = mask[i] & ruleMask[i];
    } else {
      for (let i = 0; i < rowCount; i += 1) mask[i] = mask[i] | ruleMask[i];
    }
  }
  return mask ?? new Uint8Array(rowCount).fill(1);
}

function evalRule(column: Column, rule: FilterRule, rowCount: number): Uint8Array {
  const mask = new Uint8Array(rowCount);
  const codes = column.codes;

  if (rule.op === 'empty') {
    for (let i = 0; i < rowCount; i += 1) if (codes[i] < 0) mask[i] = 1;
    return mask;
  }
  if (rule.op === 'notEmpty') {
    for (let i = 0; i < rowCount; i += 1) if (codes[i] >= 0) mask[i] = 1;
    return mask;
  }

  const value = rule.value.trim();

  if (rule.op === 'contains' || rule.op === 'notContains') {
    const needle = value.toLocaleLowerCase('ms');
    const lower = lowerDict(column);
    for (let i = 0; i < rowCount; i += 1) {
      const code = codes[i];
      if (code < 0) continue;
      const hit = lower[code].includes(needle);
      if (rule.op === 'contains' ? hit : !hit) mask[i] = 1;
    }
    return mask;
  }

  const numericColumn = column.meta.kind === 'number' || column.meta.kind === 'income' || column.meta.kind === 'date';

  if ((rule.op === 'gt' || rule.op === 'gte' || rule.op === 'lt' || rule.op === 'lte') && numericColumn) {
    const target = column.meta.kind === 'date' ? parseDate(value) : parseNumber(value);
    if (target === null || !column.numeric) return mask;
    for (let i = 0; i < rowCount; i += 1) {
      const code = codes[i];
      if (code < 0) continue;
      const current = column.numeric[code];
      if (!Number.isFinite(current)) continue;
      const hit =
        rule.op === 'gt'
          ? current > target
          : rule.op === 'gte'
            ? current >= target
            : rule.op === 'lt'
              ? current < target
              : current <= target;
      if (hit) mask[i] = 1;
    }
    return mask;
  }

  if ((rule.op === 'eq' || rule.op === 'neq') && numericColumn && column.numeric) {
    const target = column.meta.kind === 'date' ? parseDate(value) : parseNumber(value);
    if (target === null) return mask;
    for (let i = 0; i < rowCount; i += 1) {
      const code = codes[i];
      if (code < 0) continue;
      const current = column.numeric[code];
      if (!Number.isFinite(current)) continue;
      const hit = current === target;
      if (rule.op === 'eq' ? hit : !hit) mask[i] = 1;
    }
    return mask;
  }

  const code = findCode(column, value);
  if (code < 0) {
    if (rule.op === 'neq') {
      for (let i = 0; i < rowCount; i += 1) if (codes[i] >= 0) mask[i] = 1;
    }
    return mask;
  }

  for (let i = 0; i < rowCount; i += 1) {
    const current = codes[i];
    if (current < 0) continue;
    if (rule.op === 'eq' ? current === code : current !== code) mask[i] = 1;
  }
  return mask;
}

function previewFor(table: Table, mask: Uint8Array): PreviewData {
  const columns = table.columns.map((column) => column.meta);
  const rows: string[][] = [];
  for (let i = 0; i < table.rowCount && rows.length < PREVIEW_ROWS; i += 1) {
    if (!mask[i]) continue;
    const row: string[] = new Array<string>(columns.length);
    for (let c = 0; c < columns.length; c += 1) {
      const column = table.columns[c];
      const code = column.codes[i];
      const raw = code >= 0 ? column.dict[code] : '';
      row[c] = columns[c].sensitive ? maskValue(column.meta.kind, column.meta.role, raw) : raw;
    }
    rows.push(row);
  }
  return { columns: columns.map((column) => column.label), rows, shown: rows.length };
}

function groupCounts(table: Table, mask: Uint8Array, groupIndex: number): { groups: GroupRow[]; distinct: number; truncated: boolean } {
  const column = table.columns[groupIndex];
  const counts = new Int32Array(column.dict.length);
  let blank = 0;
  let matched = 0;

  for (let i = 0; i < table.rowCount; i += 1) {
    if (!mask[i]) continue;
    matched += 1;
    const code = column.codes[i];
    if (code < 0) blank += 1;
    else counts[code] += 1;
  }

  const rows: GroupRow[] = [];
  for (let code = 0; code < counts.length; code += 1) {
    if (counts[code] === 0) continue;
    const raw = column.dict[code];
    rows.push({
      label: column.meta.sensitive ? maskValue(column.meta.kind, column.meta.role, raw) : raw,
      count: counts[code],
      percent: matched === 0 ? 0 : (counts[code] / matched) * 100,
    });
  }
  if (blank > 0) {
    rows.push({ label: '(Kosong)', count: blank, percent: matched === 0 ? 0 : (blank / matched) * 100 });
  }
  rows.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'ms'));

  const distinct = rows.length;
  let truncated = false;
  let groups = rows;
  if (rows.length > MAX_GROUPS) {
    truncated = true;
    const rest = rows.slice(MAX_GROUPS);
    const restCount = rest.reduce((sum, row) => sum + row.count, 0);
    groups = rows.slice(0, MAX_GROUPS);
    groups.push({ label: 'Lain-lain', count: restCount, percent: matched === 0 ? 0 : (restCount / matched) * 100 });
  }

  return { groups, distinct, truncated };
}

export function runQuery(table: Table, query: EngineQuery): QueryResult {
  const started = performance.now();
  const mask = matchesFor(table, query);

  let matched = 0;
  for (let i = 0; i < mask.length; i += 1) matched += mask[i];

  const groupIndex = query.groupBy >= 0 && query.groupBy < table.columns.length ? query.groupBy : 0;
  const grouped = groupCounts(table, mask, groupIndex);
  const preview = previewFor(table, mask);

  return {
    matched,
    total: table.rowCount,
    percent: table.rowCount === 0 ? 0 : (matched / table.rowCount) * 100,
    distinct: grouped.distinct,
    groupByLabel: table.columns[groupIndex].meta.label,
    groups: grouped.groups,
    groupsTruncated: grouped.truncated,
    preview,
    stats: computeStats(table, mask),
    filterMs: performance.now() - started,
  };
}
