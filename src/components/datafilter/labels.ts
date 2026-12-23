import type { ColumnKind, FileKind, Operator } from '@/core/types';

export const FILE_TYPE_LABEL: Record<FileKind, string> = {
  student: 'Senarai murid',
  teacher: 'eOperasi guru',
  generic: 'Fail umum',
};

interface OperatorOption {
  value: Operator;
  label: string;
}

const TEXT_OPERATORS: OperatorOption[] = [
  { value: 'eq', label: 'Sama dengan' },
  { value: 'neq', label: 'Bukan' },
  { value: 'contains', label: 'Mengandungi' },
  { value: 'notContains', label: 'Tidak mengandungi' },
  { value: 'notEmpty', label: 'Ada nilai' },
  { value: 'empty', label: 'Kosong' },
];

const NUMBER_OPERATORS: OperatorOption[] = [
  { value: 'eq', label: 'Sama dengan' },
  { value: 'gt', label: 'Lebih daripada' },
  { value: 'gte', label: 'Lebih atau sama' },
  { value: 'lt', label: 'Kurang daripada' },
  { value: 'lte', label: 'Kurang atau sama' },
  { value: 'notEmpty', label: 'Ada nilai' },
  { value: 'empty', label: 'Kosong' },
];

export function operatorsFor(kind: ColumnKind): OperatorOption[] {
  return kind === 'number' || kind === 'income' || kind === 'date' ? NUMBER_OPERATORS : TEXT_OPERATORS;
}

export function operatorLabel(kind: ColumnKind, op: Operator): string {
  return operatorsFor(kind).find((option) => option.value === op)?.label ?? op;
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat('ms-MY').format(value);
}

export function formatMs(value: number): string {
  if (value < 1) return '<1 ms';
  if (value < 100) return `${value.toFixed(1)} ms`;
  return `${Math.round(value)} ms`;
}

export function valueHint(kind: ColumnKind): string {
  if (kind === 'income') return 'Contoh: 3200';
  if (kind === 'date') return 'Contoh: 2011-04-15';
  if (kind === 'number') return 'Nombor';
  if (kind === 'ic') return 'Taip IC tanpa sempang';
  return 'Taip nilai tepat';
}
