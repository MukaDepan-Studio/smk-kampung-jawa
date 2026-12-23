import type { AdminUser } from '@/lib/types';

/**
 * Mock admin data for the demo console. Every row here is illustrative and is
 * labelled `Demo` in the UI. The real records land in D1 at M5.
 */

export const ADMIN_USERS: AdminUser[] = [
  {
    id: 'u-1',
    email: 'admin@smkkj.demo',
    name: 'Pentadbir Demo',
    role: 'owner',
    active: true,
  },
  {
    id: 'u-2',
    email: 'pk.pentadbiran@smkkj.demo',
    name: 'PK Pentadbiran',
    role: 'admin',
    active: true,
  },
  {
    id: 'u-3',
    email: 'guru.data@smkkj.demo',
    name: 'Guru Data',
    role: 'editor',
    active: true,
  },
  {
    id: 'u-4',
    email: 'guru.koku@smkkj.demo',
    name: 'Guru Kokurikulum',
    role: 'teacher',
    active: false,
  },
];

export interface AuditRow {
  id: string;
  actor: string;
  action: string;
  entity: string;
  time: string;
}

export const AUDIT_ROWS: AuditRow[] = [
  {
    id: 'a-1',
    actor: 'admin@smkkj.demo',
    action: 'Kemas kini pautan',
    entity: 'Pautan · PIBG',
    time: '08 Dis 2026, 09:14',
  },
  {
    id: 'a-2',
    actor: 'pk.pentadbiran@smkkj.demo',
    action: 'Tukar kuota',
    entity: 'SPDK · Bola Jaring (28 → 30)',
    time: '07 Dis 2026, 16:40',
  },
  {
    id: 'a-3',
    actor: 'guru.data@smkkj.demo',
    action: 'Import analitik',
    entity: 'EMIS 2026 · 42 agregat',
    time: '06 Dis 2026, 11:02',
  },
  {
    id: 'a-4',
    actor: 'admin@smkkj.demo',
    action: 'Sembunyi pautan',
    entity: 'Pautan · e-Pembelajaran',
    time: '05 Dis 2026, 14:27',
  },
  {
    id: 'a-5',
    actor: 'admin@smkkj.demo',
    action: 'Jemput akaun',
    entity: 'Akaun · guru.koku@smkkj.demo',
    time: '04 Dis 2026, 08:55',
  },
  {
    id: 'a-6',
    actor: 'pk.pentadbiran@smkkj.demo',
    action: 'Buka tingkap SPDK',
    entity: 'SPDK · Pilihan 2',
    time: '03 Dis 2026, 10:10',
  },
  {
    id: 'a-7',
    actor: 'guru.data@smkkj.demo',
    action: 'Kemas kini agregat',
    entity: 'Kehadiran · Nov 2026',
    time: '02 Dis 2026, 15:32',
  },
  {
    id: 'a-8',
    actor: 'admin@smkkj.demo',
    action: 'Log masuk',
    entity: 'Sesi · pelayar ini',
    time: '01 Dis 2026, 07:48',
  },
];

export interface WaitlistRow {
  id: string;
  name: string;
  klass: string;
  unit: string;
  preference: 1 | 2 | 3;
  since: string;
}

export const SPDK_WAITLIST: WaitlistRow[] = [
  {
    id: 'w-1',
    name: 'Murid demo 01',
    klass: '3 Amanah',
    unit: 'Kadet Polis',
    preference: 1,
    since: '02 Dis 2026',
  },
  {
    id: 'w-2',
    name: 'Murid demo 02',
    klass: '3 Amanah',
    unit: 'Kadet Polis',
    preference: 2,
    since: '02 Dis 2026',
  },
  {
    id: 'w-3',
    name: 'Murid demo 03',
    klass: '4 Bestari',
    unit: 'Bola Sepak',
    preference: 1,
    since: '03 Dis 2026',
  },
  {
    id: 'w-4',
    name: 'Murid demo 04',
    klass: '2 Cekal',
    unit: 'Bola Sepak',
    preference: 3,
    since: '04 Dis 2026',
  },
  {
    id: 'w-5',
    name: 'Murid demo 05',
    klass: '5 Dinamik',
    unit: 'Kelab STEM',
    preference: 2,
    since: '05 Dis 2026',
  },
];

export interface ChangeRow {
  id: string;
  action: string;
  detail: string;
  time: string;
  actor: string;
}

export const RECENT_CHANGES: ChangeRow[] = [
  {
    id: 'c-1',
    action: 'Pautan dikemas kini',
    detail: 'PIBG — URL masih kosong',
    time: '08 Dis 2026, 09:14',
    actor: 'admin@smkkj.demo',
  },
  {
    id: 'c-2',
    action: 'Kuota diubah',
    detail: 'Bola Jaring 28 → 30',
    time: '07 Dis 2026, 16:40',
    actor: 'pk.pentadbiran@smkkj.demo',
  },
  {
    id: 'c-3',
    action: 'Analitik diimport',
    detail: 'EMIS 2026, 42 agregat (belum terbit)',
    time: '06 Dis 2026, 11:02',
    actor: 'guru.data@smkkj.demo',
  },
  {
    id: 'c-4',
    action: 'Akaun dijemput',
    detail: 'guru.koku@smkkj.demo — peranan guru',
    time: '04 Dis 2026, 08:55',
    actor: 'admin@smkkj.demo',
  },
  {
    id: 'c-5',
    action: 'Tingkap SPDK dibuka',
    detail: 'Pilihan 2 — 15 Dis hingga 19 Dis 2026',
    time: '03 Dis 2026, 10:10',
    actor: 'pk.pentadbiran@smkkj.demo',
  },
];

export interface SpdkWindow {
  id: string;
  label: string;
  range: string;
  status: 'draf' | 'menunggu' | 'dibuka';
  note: string;
}

export const SPDK_WINDOWS: SpdkWindow[] = [
  {
    id: 'win-1',
    label: 'Pilihan 2 — semakan kuota',
    range: '15 Dis – 19 Dis 2026',
    status: 'menunggu',
    note: 'Menunggu kelulusan pengetua',
  },
  {
    id: 'win-2',
    label: 'Pengesahan Tingkatan 1',
    range: '05 Jan – 09 Jan 2027',
    status: 'draf',
    note: 'Belum dijadualkan',
  },
  {
    id: 'win-3',
    label: 'Pilihan 1 — penutup',
    range: '01 Dis – 05 Dis 2026',
    status: 'dibuka',
    note: 'Ditutup, menunggu pengesahan',
  },
];
