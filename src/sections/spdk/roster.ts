/**
 * Senarai kelas contoh untuk aliran SPDK.
 *
 * SEMUA rekod di sini adalah rekaan. Tiada data murid sebenar, dan tiada
 * nombor kad pengenalan yang sah. Senarai ini wujud supaya aliran pengesahan
 * identiti boleh diuji tanpa menyentuh data sekolah.
 */

export type SpdkForm = 1 | 2 | 3 | 4 | 5;

export interface SpdkStudent {
  id: string;
  name: string;
  /** Format contoh: 110405-10-0001. Bukan nombor sebenar. */
  ic: string;
  form: SpdkForm;
  className: string;
  gender: 'L' | 'P';
  ppki: boolean;
  /** Kod sekali guna yang dikeluarkan oleh guru kelas. */
  code: string;
}

export interface IdentityInput {
  ic: string;
  name: string;
  className: string;
}

export type LookupResult =
  | { ok: true; student: SpdkStudent }
  | { ok: false; error: string };

export const SPDK_ROSTER: SpdkStudent[] = [
  {
    id: 's-irfan',
    name: 'Muhammad Irfan bin Rosli',
    ic: '110405-10-0001',
    form: 3,
    className: '3 Amanah',
    gender: 'L',
    ppki: false,
    code: 'KAD-3A-014',
  },
  {
    id: 's-aisyah',
    name: 'Nur Aisyah binti Kamal',
    ic: '110718-10-0002',
    form: 3,
    className: '3 Amanah',
    gender: 'P',
    ppki: false,
    code: 'KAD-3A-021',
  },
  {
    id: 's-arvind',
    name: 'Arvind a/l Subramaniam',
    ic: '120203-10-0003',
    form: 1,
    className: '1 Bestari',
    gender: 'L',
    ppki: false,
    code: 'KAD-1B-007',
  },
  {
    id: 's-nurul',
    name: 'Nurul Huda binti Zainal',
    ic: '090912-10-0004',
    form: 4,
    className: '4 Cekap',
    gender: 'P',
    ppki: false,
    code: 'KAD-4C-011',
  },
  {
    id: 's-wei-sheng',
    name: 'Lim Wei Sheng',
    ic: '080627-10-0005',
    form: 5,
    className: '5 Amanah',
    gender: 'L',
    ppki: false,
    code: 'KAD-5A-003',
  },
  {
    id: 's-norain',
    name: 'Siti Norain binti Ahmad',
    ic: '121105-10-0006',
    form: 2,
    className: '2 Dinamik',
    gender: 'P',
    ppki: false,
    code: 'KAD-2D-019',
  },
  {
    id: 's-haziq',
    name: 'Muhammad Haziq bin Fauzi',
    ic: '110820-10-0007',
    form: 2,
    className: '2 Dinamik',
    gender: 'L',
    ppki: true,
    code: 'KAD-2D-026',
  },
  {
    id: 's-dayang',
    name: 'Dayang Nurul binti Awang',
    ic: '090314-10-0008',
    form: 5,
    className: '5 Cekap',
    gender: 'P',
    ppki: true,
    code: 'KAD-5C-012',
  },
  {
    id: 's-kavitha',
    name: 'Kavitha a/p Ramesh',
    ic: '120429-10-0009',
    form: 1,
    className: '1 Bestari',
    gender: 'P',
    ppki: false,
    code: 'KAD-1B-018',
  },
  {
    id: 's-zaki',
    name: 'Ahmad Zaki bin Othman',
    ic: '100106-10-0010',
    form: 4,
    className: '4 Cekap',
    gender: 'L',
    ppki: false,
    code: 'KAD-4C-004',
  },
];

/** Murid lelaki Tingkatan 3 — kes yang mendedahkan masalah kuota. */
export const DEMO_STUDENT: SpdkStudent = SPDK_ROSTER[0];

/** Tiga identiti contoh untuk mencuba kelayakan yang berbeza. */
export const SAMPLE_STUDENTS: SpdkStudent[] = [
  SPDK_ROSTER[0],
  SPDK_ROSTER[1],
  SPDK_ROSTER[6],
];

function normalizeIc(value: string): string {
  return value.replace(/\D/g, '');
}

function normalizeName(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeClass(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function maskIc(ic: string): string {
  const digits = normalizeIc(ic);
  return `••••••-••-${digits.slice(-4)}`;
}

/**
 * Sahkan IC, nama dan kelas terhadap senarai contoh.
 * IC menentukan rekod; nama dan kelas mesti sepadan supaya murid lain
 * tidak boleh mendaftar menggunakan nombor IC yang dijumpai.
 */
export function verifyIdentity(input: IdentityInput): LookupResult {
  const ic = normalizeIc(input.ic);
  if (!ic) {
    return { ok: false, error: 'Masukkan nombor kad pengenalan.' };
  }

  const student = SPDK_ROSTER.find((entry) => normalizeIc(entry.ic) === ic);
  if (!student) {
    return {
      ok: false,
      error:
        'Nombor IC ini tiada dalam senarai kelas. Semak semula nombor, atau hubungi guru kelas anda.',
    };
  }

  if (!normalizeName(input.name)) {
    return { ok: false, error: 'Masukkan nama penuh anda.' };
  }
  if (normalizeName(input.name) !== normalizeName(student.name)) {
    return {
      ok: false,
      error:
        'Nama tidak sepadan dengan IC ini. Masukkan nama penuh seperti dalam kad pengenalan.',
    };
  }

  if (!normalizeClass(input.className)) {
    return { ok: false, error: 'Masukkan kelas anda, contohnya 3 Amanah.' };
  }
  if (normalizeClass(input.className) !== normalizeClass(student.className)) {
    return {
      ok: false,
      error:
        'Kelas tidak sepadan dengan rekod IC ini. Semak ejaan kelas anda, contohnya 3 Amanah.',
    };
  }

  return { ok: true, student };
}

export function verifyCode(code: string): LookupResult {
  const key = code.trim().toUpperCase();
  if (!key) {
    return { ok: false, error: 'Masukkan kod sekali guna daripada guru kelas.' };
  }

  const student = SPDK_ROSTER.find((entry) => entry.code.toUpperCase() === key);
  if (!student) {
    return {
      ok: false,
      error:
        'Kod ini tidak sah atau sudah digunakan. Minta kod baharu daripada guru kelas anda.',
    };
  }

  return { ok: true, student };
}
