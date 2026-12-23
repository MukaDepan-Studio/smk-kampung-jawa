import type { ColumnMeta, Conjunction, FilterRule, Operator } from './types';

/** BM sentence for the active rule set, e.g. `Murid Tingkatan 3 dan beragama Islam.` */

const OPERATOR_WORDS: Record<Operator, string> = {
  eq: 'sama dengan',
  neq: 'bukan',
  contains: 'mengandungi',
  notContains: 'tidak mengandungi',
  empty: 'kosong',
  notEmpty: 'ada nilai',
  gt: 'lebih daripada',
  gte: 'lebih atau sama dengan',
  lt: 'kurang daripada',
  lte: 'kurang atau sama dengan',
};

function clause(rule: FilterRule, column: ColumnMeta): string {
  const value = rule.value.trim();
  const label = column.label;
  const pretty = prettyValue(value);

  if (rule.op === 'empty') return `${label} kosong`;
  if (rule.op === 'notEmpty') return `${label} ada nilai`;

  if (rule.op === 'eq') {
    switch (column.role) {
      case 'form':
        return pretty;
      case 'gender':
        return pretty.toLowerCase();
      case 'religion':
        return `beragama ${pretty}`;
      case 'race':
        return `berbangsa ${pretty}`;
      case 'incomeGroup':
        return `kumpulan ${pretty}`;
      case 'age':
        return `berumur ${pretty} tahun`;
      case 'status':
        return `status ${pretty}`;
      case 'class':
        return `kelas ${pretty}`;
      case 'okuStatus':
        return `status OKU ${pretty}`;
      case 'siblings':
        return `${pretty} adik-beradik dalam fail`;
      default:
        return `${label} = ${pretty}`;
    }
  }

  return `${label} ${OPERATOR_WORDS[rule.op]} ${pretty}`;
}

/** `TINGKATAN 3` → `Tingkatan 3`, `ISLAM` → `Islam`, `B40` stays `B40`. */
function prettyValue(value: string): string {
  if (!value || !/^[A-Z0-9\s/&-]+$/.test(value)) return value;
  return value
    .toLowerCase()
    .replace(/(^|[\s/-])([a-z])/g, (_match, prefix: string, letter: string) => `${prefix}${letter.toUpperCase()}`);
}

export function describeRules(rules: FilterRule[], columns: ColumnMeta[], conjunction: Conjunction): string {
  const valid = rules.filter((rule) => {
    const column = columns[rule.column];
    if (!column) return false;
    return rule.op === 'empty' || rule.op === 'notEmpty' || rule.value.trim() !== '';
  });
  if (valid.length === 0) return 'Semua rekod dipaparkan.';

  const parts = valid.map((rule) => clause(rule, columns[rule.column]));
  const joiner = conjunction === 'and' ? ' dan ' : ' atau ';
  return `Murid ${parts.join(joiner)}.`;
}

export function summaryCopyText(
  sentence: string,
  matched: number,
  total: number,
  groups: { label: string; count: number; percent: number }[],
  groupLabel: string,
): string {
  const top = groups
    .slice(0, 3)
    .map((group) => `${group.label}: ${group.count} (${group.percent.toFixed(1)}%)`)
    .join(', ');
  const percent = total === 0 ? 0 : (matched / total) * 100;
  return `${sentence} ${matched.toLocaleString('ms-MY')} daripada ${total.toLocaleString('ms-MY')} (${percent.toFixed(1)}%). Kumpulan ${groupLabel}: ${top}.`;
}
