import { DASHBOARD_YEARS, METRICS } from '@/data/metrics';
import type { MetricScope, MetricSnapshot } from '@/lib/types';

export const CURRENT_YEAR = '2026';
export const CLASSROOM_COUNT = 60;
export const ATTENDANCE_TARGET = 95;
export const DEMO_SOURCE = 'Data demo · belum disahkan sekolah';
export const UPDATED_AT = '2026-11-12';

export const MONTHS_BM = [
  'Jan',
  'Feb',
  'Mac',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Ogos',
  'Sep',
  'Okt',
  'Nov',
  'Dis',
] as const;

export function formatUpdatedAt(iso: string): string {
  const [year, month, day] = iso.split('-');
  const monthIndex = Number(month) - 1;
  const monthLabel = MONTHS_BM[monthIndex] ?? '';
  return `${day} ${monthLabel} ${year}`;
}

export function rowsFor(period: string, scope: MetricScope): MetricSnapshot[] {
  return METRICS.filter((metric) => metric.period === period && metric.scope === scope);
}

export function attendanceRows(year: string): MetricSnapshot[] {
  return METRICS.filter(
    (metric) => metric.scope === 'attendance' && metric.period.startsWith(`${year}-`),
  );
}

export interface SchoolPoint {
  label: string;
  value: number;
}

/** Five historical years of enrolment. Used by the enrolment chart. */
export function schoolSeries(): SchoolPoint[] {
  return DASHBOARD_YEARS.map((year) => {
    const row = METRICS.find(
      (metric) => metric.scope === 'school' && metric.period === year,
    );
    return { label: year, value: row?.value ?? 0 };
  });
}

export function schoolValue(year: string): number | null {
  const row = METRICS.find((metric) => metric.scope === 'school' && metric.period === year);
  return row ? row.value : null;
}

export interface YearChange {
  previousYear: string;
  difference: number;
  percent: number;
}

export function changeFromPrevious(year: string): YearChange | null {
  const index = DASHBOARD_YEARS.indexOf(year);
  if (index <= 0) return null;

  const previousYear = DASHBOARD_YEARS[index - 1] ?? '';
  const current = schoolValue(year);
  const previous = schoolValue(previousYear);
  if (current === null || previous === null || previous === 0) return null;

  const difference = current - previous;
  return {
    previousYear,
    difference,
    percent: (difference / previous) * 100,
  };
}
