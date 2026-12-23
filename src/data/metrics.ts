import type { MetricSnapshot } from '@/lib/types';

/**
 * Demo aggregates. Nothing here is school-approved yet, so `approved` is false
 * everywhere and the dashboard must show a "Data demo" badge.
 * Replace with the real aggregates at M5 (admin import writes approved rows).
 */
const source = 'Data demo · belum disahkan sekolah';
const updatedAt = '2026-11-12';

const row = (
  id: string,
  period: string,
  scope: MetricSnapshot['scope'],
  key: string,
  value: number,
  unit: MetricSnapshot['unit'] = 'count',
): MetricSnapshot => ({
  id,
  period,
  scope,
  key,
  value,
  unit,
  source,
  approved: false,
  updatedAt,
});

export const METRICS: MetricSnapshot[] = [
  // enrolment by year
  row('enrol-2022', '2022', 'school', 'Jumlah murid', 1980),
  row('enrol-2023', '2023', 'school', 'Jumlah murid', 1940),
  row('enrol-2024', '2024', 'school', 'Jumlah murid', 1912),
  row('enrol-2025', '2025', 'school', 'Jumlah murid', 1895),
  row('enrol-2026', '2026', 'school', 'Jumlah murid', 1876),

  // gender
  row('gender-l', '2026', 'gender', 'Lelaki', 952),
  row('gender-p', '2026', 'gender', 'Perempuan', 924),

  // race
  row('race-melayu', '2026', 'race', 'Melayu', 1210),
  row('race-cina', '2026', 'race', 'Cina', 286),
  row('race-india', '2026', 'race', 'India', 312),
  row('race-lain', '2026', 'race', 'Lain-lain', 68),

  // religion
  row('religion-islam', '2026', 'religion', 'Islam', 1290),
  row('religion-buddha', '2026', 'religion', 'Buddha', 244),
  row('religion-hindu', '2026', 'religion', 'Hindu', 268),
  row('religion-kristian', '2026', 'religion', 'Kristian', 58),
  row('religion-lain', '2026', 'religion', 'Lain-lain', 16),

  // forms
  row('form-1', '2026', 'form', 'Tingkatan 1', 402),
  row('form-2', '2026', 'form', 'Tingkatan 2', 388),
  row('form-3', '2026', 'form', 'Tingkatan 3', 374),
  row('form-4', '2026', 'form', 'Tingkatan 4', 366),
  row('form-5', '2026', 'form', 'Tingkatan 5', 346),

  // teachers
  row('teacher-total', '2026', 'teacher', 'Jumlah guru', 118),
  row('teacher-l', '2026', 'teacher', 'Guru lelaki', 42),
  row('teacher-p', '2026', 'teacher', 'Guru perempuan', 76),

  // attendance
  row('att-jan', '2026-01', 'attendance', 'Jan', 94.2, 'percent'),
  row('att-feb', '2026-02', 'attendance', 'Feb', 93.6, 'percent'),
  row('att-mar', '2026-03', 'attendance', 'Mac', 94.8, 'percent'),
  row('att-apr', '2026-04', 'attendance', 'Apr', 95.1, 'percent'),
  row('att-may', '2026-05', 'attendance', 'Mei', 93.9, 'percent'),
  row('att-jun', '2026-06', 'attendance', 'Jun', 92.4, 'percent'),
  row('att-jul', '2026-07', 'attendance', 'Jul', 94.6, 'percent'),
  row('att-aug', '2026-08', 'attendance', 'Ogos', 95.3, 'percent'),
  row('att-sep', '2026-09', 'attendance', 'Sep', 94.9, 'percent'),
  row('att-oct', '2026-10', 'attendance', 'Okt', 93.8, 'percent'),
  row('att-nov', '2026-11', 'attendance', 'Nov', 92.9, 'percent'),
];

export const DASHBOARD_YEARS = ['2022', '2023', '2024', '2025', '2026'];
