/**
 * Data contoh untuk konsol guru. Semua nama, kiraan dan aduan adalah rekaan.
 */

export type IssueStatus = 'baru' | 'tindakan' | 'selesai';

export interface WaitlistGroup {
  unitId: string;
  names: string[];
}

export interface ConflictEntry {
  id: string;
  student: string;
  className: string;
  unitId: string;
  reason: string;
}

export interface IssueEntry {
  id: string;
  from: string;
  role: string;
  body: string;
  ref: string;
  status: IssueStatus;
}

export const TEACHER_WAITLIST: WaitlistGroup[] = [
  {
    unitId: 'kadet-polis',
    names: ['Muhammad Irfan bin Rosli', 'Lim Wei Sheng', 'Arvind a/l Subramaniam'],
  },
  {
    unitId: 'bola-sepak',
    names: ['Ahmad Zaki bin Othman', 'Muhammad Irfan bin Rosli'],
  },
];

export const TEACHER_CONFLICTS: ConflictEntry[] = [
  {
    id: 'konflik-1',
    student: 'Muhammad Haziq bin Fauzi',
    className: '2 Dinamik',
    unitId: 'kadet-polis',
    reason: 'Murid PPKI memilih unit yang tidak menyediakan sokongan PPKI',
  },
  {
    id: 'konflik-2',
    student: 'Nurul Huda binti Zainal',
    className: '4 Cekap',
    unitId: 'bola-sepak',
    reason: 'Murid perempuan memilih unit lelaki sahaja',
  },
  {
    id: 'konflik-3',
    student: 'Dayang Nurul binti Awang',
    className: '5 Cekap',
    unitId: 'bola-jaring',
    reason: 'Murid PPKI memilih unit yang tidak menyediakan sokongan PPKI',
  },
];

export const TEACHER_ISSUES: IssueEntry[] = [
  {
    id: 'isu-1',
    from: 'Pn. Norhayati',
    role: 'Guru kelas 3 Amanah',
    body: 'Kadet Polis sudah penuh sebelum tetingkap Tingkatan 3 ditutup. Ibu bapa bertanya sama ada pilihan kedua akan dipertimbangkan.',
    ref: 'Kelas 3 Amanah',
    status: 'baru',
  },
  {
    id: 'isu-2',
    from: 'Pn. Sharifah',
    role: 'PK Pendidikan Khas',
    body: 'Dua murid PPKI tidak menemui unit yang sesuai dalam kategori sukan. Perlu semakan kuota Badminton.',
    ref: 'Pendidikan Khas',
    status: 'tindakan',
  },
  {
    id: 'isu-3',
    from: 'Meja pendaftaran',
    role: 'Dewan sekolah',
    body: 'Pencetak di meja pendaftaran tidak dapat mencetak resit. Resit digital masih boleh ditunjukkan.',
    ref: 'Dewan',
    status: 'selesai',
  },
];

export const ISSUE_STATUS_LABELS: Record<IssueStatus, string> = {
  baru: 'Baru',
  tindakan: 'Dalam tindakan',
  selesai: 'Selesai',
};
