import * as XLSX from 'xlsx';
import { SCHOOL } from '@/data/school';
import { csvLine } from './text';

/**
 * Synthetic fixtures. Deterministic, clearly labelled, and generated in code.
 * No real student or teacher data is ever committed or downloaded.
 */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, list: readonly T[]): T {
  return list[Math.floor(rng() * list.length) % list.length];
}

function pad(value: number, length: number): string {
  return String(value).padStart(length, '0');
}

const MALE_FIRST = [
  'AIMAN', 'AMIR', 'AQIL', 'ARIF', 'AZLAN', 'DANISH', 'FARID', 'FIRDAUS', 'HAKIM', 'HARITH',
  'IRFAN', 'KHAIRUL', 'LUQMAN', 'NAUFAL', 'RIZQI', 'SYAFIQ', 'UMAR', 'ZIKRI', 'ZULFADLI', 'ADAM',
];
const FEMALE_FIRST = [
  'AIN', 'AINA', 'ALYA', 'AMIRA', 'ANIS', 'AQILAH', 'DAMIA', 'FARAH', 'HANIS', 'HUMAIRA',
  'INSYIRAH', 'KHAIRUNNISA', 'LATIFAH', 'NAJIHAH', 'NURUL', 'QAISARA', 'SOFEA', 'SYAHIRAH', 'WARDINA', 'ZAHRA',
];
const MALAY_PATRONYMIC = [
  'BIN ABDULLAH', 'BIN AHMAD', 'BIN HASSAN', 'BIN ISMAIL', 'BIN OSMAN', 'BIN RAHMAN',
  'BIN SAMSUDIN', 'BIN YUSOF', 'BIN ZULKIFLI', 'BIN ABU BAKAR',
];
const MALAY_MATRONYMIC = [
  'BINTI ABDULLAH', 'BINTI AHMAD', 'BINTI HASSAN', 'BINTI ISMAIL', 'BINTI OSMAN', 'BINTI RAHMAN',
  'BINTI SAMSUDIN', 'BINTI YUSOF', 'BINTI ZULKIFLI', 'BINTI ABU BAKAR',
];
const CHINESE_NAMES = [
  'LIM WEI JIAN', 'TAN MEI LING', 'CHONG KAI WEN', 'LEE JIA HUI', 'NG SHU YI',
  'WONG ZHI HAO', 'TEOH XIN YI', 'GOH CHUN KIT', 'YAP LI WEN', 'CHEAH HUI MIN',
];
const INDIAN_NAMES = [
  'ARJUN A/L SURESH', 'DINESH A/L RAJENDRAN', 'KAVITHA A/P MURUGAN', 'PRIYA A/P SELVAM',
  'RAVI A/L KUMARAN', 'SHARMILA A/P GANESH', 'VIJAY A/L RAMASAMY', 'NITHYA A/P ARUMUGAM',
  'SURESH A/L MANICKAM', 'DIVYA A/P THANARAJ',
];
const OTHER_NAMES = ['NUR AQILAH BINTI HASSAN', 'MUHAMMAD RIDZWAN BIN OMAR', 'SITI HAJAR BINTI ALI'];

const RACES = ['MELAYU', 'CINA', 'INDIA', 'LAIN-LAIN'] as const;
const RACE_WEIGHTS = [0.6, 0.2, 0.1, 0.1];
const RELIGIONS: Record<string, string[]> = {
  MELAYU: ['ISLAM'],
  CINA: ['BUDDHA', 'KRISTIAN', 'ISLAM', 'TAOISME'],
  INDIA: ['HINDU', 'KRISTIAN', 'ISLAM'],
  'LAIN-LAIN': ['ISLAM', 'KRISTIAN', 'LAIN-LAIN'],
};
const CLASS_NAMES = ['AMANAH', 'BESTARI', 'CEKAP', 'DINAMIK', 'EFISIEN'];
const STREAMS = ['ALIRAN PERDANA', 'ALIRAN PERDANA', 'ALIRAN PERDANA', 'ALIRAN AGAMA', 'ALIRAN KEMAHIRAN'];
const INCOME_PATTERNS = ['3200', 'RM 4,500', '1,850.00', 'TIADA', '', '6200', '7400', '9800', '11000', '1500'];
const JOBS = ['KAKITANGAN SWASTA', 'KERANI', 'PENIAGA', 'PEMANDU', 'GURU', 'PESARA', 'TIDAK BEKERJA', 'JURUTEKNIK'];
const DISTRICTS = ['KLANG', 'PETALING', 'SHAH ALAM', 'KUALA SELANGOR'];
const OKU_CATEGORIES = ['LEMBAP BELAJAR', 'MASALAH PENGLIHATAN', 'MASALAH PENDENGARAN', 'AUTISME', 'KURANG UPAYA FIZIKAL'];

function weightedRace(rng: () => number): string {
  const roll = rng();
  let acc = 0;
  for (let i = 0; i < RACES.length; i += 1) {
    acc += RACE_WEIGHTS[i];
    if (roll < acc) return RACES[i];
  }
  return 'MELAYU';
}

function studentName(rng: () => number, race: string, male: boolean): string {
  if (race === 'CINA') return pick(rng, CHINESE_NAMES);
  if (race === 'INDIA') return pick(rng, INDIAN_NAMES);
  if (race === 'LAIN-LAIN') return pick(rng, OTHER_NAMES);
  const first = pick(rng, male ? MALE_FIRST : FEMALE_FIRST);
  const second = pick(rng, male ? MALAY_PATRONYMIC : MALAY_MATRONYMIC);
  return `${first} ${second}`;
}

const MALE_GUARDIAN_NAMES = ['ABDULLAH BIN OMAR', 'AHMAD BIN HASSAN', 'ISMAIL BIN YUSOF', 'RAHMAN BIN SULAIMAN', 'ZULKIFLI BIN ABDUL'];
const FEMALE_GUARDIAN_NAMES = ['SITI BINTI OSMAN', 'ZAINAB BINTI RAHMAN', 'FARIDAH BINTI YUSOF', 'NORAINI BINTI AHMAD', 'HASNAH BINTI ALI'];

function formatIc(digits: string): string {
  return `${digits.slice(0, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 12)}`;
}

interface Family {
  guardian1Ic: string;
  guardian1Name: string;
  guardian1Job: string;
  guardian1Income: string;
  guardian2Ic: string;
  guardian2Name: string;
  guardian2Job: string;
  guardian2Income: string;
  phone: string;
  address: string;
  bank: string;
}

function buildFamilies(rng: () => number, count: number): Family[] {
  const used = new Set<string>();
  const families: Family[] = [];

  for (let i = 0; i < count; i += 1) {
    let g1 = '';
    do {
      const year = 1965 + Math.floor(rng() * 26);
      const month = 1 + Math.floor(rng() * 12);
      const day = 1 + Math.floor(rng() * 27);
      g1 = `${pad(year, 4).slice(2)}${pad(month, 2)}${pad(day, 2)}${pad(10 + Math.floor(rng() * 4), 2)}${pad(Math.floor(rng() * 900) + 100, 3)}${Math.floor(rng() * 10)}`;
    } while (used.has(g1));
    used.add(g1);

    const g2exists = rng() > 0.18;
    let g2 = '';
    if (g2exists) {
      do {
        const year = 1968 + Math.floor(rng() * 24);
        const month = 1 + Math.floor(rng() * 12);
        const day = 1 + Math.floor(rng() * 27);
        g2 = `${pad(year, 4).slice(2)}${pad(month, 2)}${pad(day, 2)}${pad(10 + Math.floor(rng() * 4), 2)}${pad(Math.floor(rng() * 900) + 100, 3)}${Math.floor(rng() * 10)}`;
      } while (used.has(g2));
      used.add(g2);
    }

    const incomePattern = () => pick(rng, INCOME_PATTERNS);
    let g1Income = incomePattern();
    let g2Income = g2exists ? incomePattern() : '';
    if (rng() < 0.02) {
      g1Income = '';
      g2Income = '';
    }

    families.push({
      guardian1Ic: formatIc(g1),
      guardian1Name: pick(rng, MALE_GUARDIAN_NAMES),
      guardian1Job: pick(rng, JOBS),
      guardian1Income: g1Income,
      guardian2Ic: g2 ? formatIc(g2) : '',
      guardian2Name: pick(rng, FEMALE_GUARDIAN_NAMES),
      guardian2Job: pick(rng, JOBS),
      guardian2Income: g2Income,
      phone: `01${Math.floor(rng() * 8)}-${pad(Math.floor(rng() * 900) + 100, 3)} ${pad(Math.floor(rng() * 9000) + 1000, 4)}`,
      address: `NO. ${1 + Math.floor(rng() * 90)}, JALAN ${pick(rng, ['MELATI', 'MERBAU', 'SERI', 'BAYU', 'CEMPAKA'])} ${1 + Math.floor(rng() * 9)}, TAMAN KLANG JAYA, ${40000 + Math.floor(rng() * 3000)} KLANG`,
      bank: `${pad(Math.floor(rng() * 9000) + 1000, 4)} ${pad(Math.floor(rng() * 9000) + 1000, 4)} ${pad(Math.floor(rng() * 9000) + 1000, 4)}`,
    });
  }
  return families;
}

export const STUDENT_SAMPLE_HEADERS: string[] = [
  'ID MURID',
  'NAMA MURID',
  'NO. PENGENALAN',
  'JENIS PENGENALAN',
  'TARIKH LAHIR',
  'JANTINA',
  'KAUM',
  'AGAMA',
  'WARGANEGARA',
  'STATUS PENGAJIAN',
  'TAHUN / TINGKATAN',
  'NAMA KELAS',
  'KETERANGAN ALIRAN',
  'NAMA GURU KELAS',
  'STATUS OKU',
  'KATEGORI KETIDAKUPAYAAN',
  'NO. PENDAFTARAN OKU',
  'STATUS YATIM',
  'STATUS ASRAMA',
  'TANGGUNGAN',
  'NO. PENGENALAN PENJAGA 1',
  'HUBUNGAN PENJAGA 1',
  'PEKERJAAN PENJAGA 1',
  'PENDAPATAN PENJAGA 1',
  'NO. PENGENALAN PENJAGA 2',
  'HUBUNGAN PENJAGA 2',
  'PEKERJAAN PENJAGA 2',
  'PENDAPATAN PENJAGA 2',
  'NO. TELEFON PENJAGA',
  'ALAMAT',
  'NO. AKAUN BANK',
  'DAERAH',
  'NEGERI',
  'POSKOD',
];

/** 3,000 synthetic students. Enough to prove the performance target. */
export function buildStudentSampleRows(): string[][] {
  const rng = mulberry32(20260930);
  const families = buildFamilies(rng, 1650);
  const rows: string[][] = [];

  for (let i = 0; i < 3000; i += 1) {
    const family = i < 1500 ? families[i % families.length] : families[Math.floor(rng() * 520)];
    const race = weightedRace(rng);
    const male = rng() > 0.5;
    const form = 1 + Math.floor(rng() * 5);
    const birthYear = 2026 - form - 12;
    const birthMonth = 1 + Math.floor(rng() * 12);
    const birthDay = 1 + Math.floor(rng() * 27);
    const stateCode = pad(10 + Math.floor(rng() * 4), 2);
    const icBody = `${pad(birthYear, 4).slice(2)}${pad(birthMonth, 2)}${pad(birthDay, 2)}${stateCode}${pad(Math.floor(rng() * 900) + 100, 3)}`;
    // 1% of rows deliberately disagree with the IC parity so the cross-check has something to find.
    const signalMale = rng() < 0.01 ? !male : male;
    const lastDigit = signalMale ? 1 + Math.floor(rng() * 5) * 2 : Math.floor(rng() * 5) * 2;
    const ic = `${icBody}${lastDigit}`;
    const isOku = rng() < 0.035;
    const religion = pick(rng, RELIGIONS[race] ?? ['ISLAM']);
    const statusRoll = rng();
    const status = statusRoll < 0.965 ? 'AKTIF' : statusRoll < 0.985 ? 'BERTUKAR' : 'BERHENTI';
    const stream = race === 'MELAYU' ? pick(rng, STREAMS) : 'ALIRAN PERDANA';

    rows.push([
      `M${String(202600000 + i + 1)}`,
      studentName(rng, race, male),
      formatIc(ic),
      'KAD PENGENALAN',
      `${pad(birthDay, 2)}/${pad(birthMonth, 2)}/${birthYear}`,
      male ? 'LELAKI' : 'PEREMPUAN',
      race,
      religion,
      'MALAYSIA',
      status,
      `TINGKATAN ${form}`,
      `${form} ${pick(rng, CLASS_NAMES)}`,
      stream,
      `${pick(rng, MALE_GUARDIAN_NAMES)}`,
      isOku ? 'YA' : 'TIADA',
      isOku ? pick(rng, OKU_CATEGORIES) : '',
      isOku ? `OKU-${2020 + Math.floor(rng() * 5)}-${pad(Math.floor(rng() * 9000) + 1000, 4)}` : '',
      rng() < 0.06 ? 'YATIM' : rng() < 0.09 ? 'YATIM PIATU' : 'TIADA',
      rng() < 0.14 ? 'YA' : 'TIADA',
      String(1 + Math.floor(rng() * 5)),
      family.guardian1Ic,
      'BAPA',
      family.guardian1Job,
      family.guardian1Income,
      family.guardian2Ic,
      'IBU',
      family.guardian2Job,
      family.guardian2Income,
      family.phone,
      family.address,
      family.bank,
      'KLANG',
      'SELANGOR',
      '41000',
    ]);
  }
  return rows;
}

export function buildStudentSampleCsv(): string {
  const rows: string[][] = [
    ['SENARAI KESELURUHAN MURID'],
    ['DATA CONTOH — DIJANA UNTUK DEMO. BUKAN DATA SEBENAR.'],
    [`SEKOLAH: ${SCHOOL.name.toUpperCase()}`],
    [`KOD SEKOLAH: ${SCHOOL.code}    TAHUN: 2026    PPD: ${SCHOOL.district}`],
    ['TARIKH CETAK: 30/09/2026'],
    STUDENT_SAMPLE_HEADERS,
    ...buildStudentSampleRows(),
  ];
  return rows.map(csvLine).join('\r\n');
}

export const TEACHER_SAMPLE_HEADERS: string[] = [
  'BIL',
  'JAWATAN',
  'NAMA',
  'KP UTAMA',
  'JANTINA',
  'GRED JAWATANHAKIKI',
  'GRED JAWATANSEMASA',
  'STATUS SANDANG',
  'TARAF JAWATAN',
  'STATUS JAWATAN',
  'OPS1',
  'OPS2',
  'OPS3',
  'SA1',
  'SA2',
  'SA3',
  'OPSYEN DOMINAN',
  'KEDUDUKAN GURU',
  'NO. TELEFON',
];

export function buildTeacherSampleRows(): string[][] {
  const rng = mulberry32(20261001);
  const roles = ['PENGETUA', 'PENOLONG KANAN', 'GURU', 'GURU', 'GURU', 'GURU', 'KAUNSELOR'];
  const ops = ['BAHASA MELAYU', 'BAHASA INGGERIS', 'MATEMATIK', 'SAINS', 'SEJARAH', 'GEOGRAFI', 'PENDIDIKAN ISLAM', 'PENDIDIKAN JASMANI'];
  const grades = ['DG41', 'DG44', 'DG48', 'DG52', 'DG54'];
  const rows: string[][] = [];
  const used = new Set<string>();

  for (let i = 0; i < 118; i += 1) {
    const male = rng() > 0.55;
    const name = studentName(rng, weightedRace(rng), male);
    let ic = '';
    do {
      ic = `${pad(65 + Math.floor(rng() * 25), 2)}${pad(1 + Math.floor(rng() * 12), 2)}${pad(1 + Math.floor(rng() * 27), 2)}${pad(10 + Math.floor(rng() * 4), 2)}${pad(Math.floor(rng() * 900) + 100, 3)}${Math.floor(rng() * 10)}`;
    } while (used.has(ic));
    used.add(ic);
    const role = i === 0 ? 'PENGETUA' : i < 5 ? 'PENOLONG KANAN' : pick(rng, roles);
    const dominant = pick(rng, ops);

    rows.push([
      String(i + 1),
      role,
      name,
      formatIc(ic),
      male ? 'LELAKI' : 'PEREMPUAN',
      pick(rng, grades),
      pick(rng, grades),
      rng() < 0.9 ? 'SEDANG MENYANDANG' : 'TIDAK MENYANDANG',
      rng() < 0.85 ? 'MURID' : 'BUKAN MURID',
      rng() < 0.92 ? 'AKTIF' : 'CUTI',
      dominant,
      pick(rng, ops),
      rng() < 0.3 ? pick(rng, ops) : '',
      pick(rng, ops),
      rng() < 0.25 ? pick(rng, ops) : '',
      '',
      dominant,
      rng() < 0.9 ? 'SEKOLAH INI' : 'BERTUKAR MASUK',
      `01${Math.floor(rng() * 8)}-${pad(Math.floor(rng() * 900) + 100, 3)} ${pad(Math.floor(rng() * 9000) + 1000, 4)}`,
    ]);
  }
  return rows;
}

export function buildTeacherSampleXlsx(): ArrayBuffer {
  const sheet = XLSX.utils.aoa_to_sheet([
    ['eOPERASI — SENARAI GURU (DATA CONTOH, BUKAN DATA SEBENAR)'],
    TEACHER_SAMPLE_HEADERS,
    ...buildTeacherSampleRows(),
  ]);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, 'GURU');
  return XLSX.write(book, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
}

export interface SampleFile {
  fileName: string;
  mime: string;
  data: string | ArrayBuffer;
}

export function buildSampleFile(kind: 'student-csv' | 'teacher-xlsx'): SampleFile {
  if (kind === 'student-csv') {
    return {
      fileName: 'contoh-murid-smkkj-3000.csv',
      mime: 'text/csv;charset=utf-8',
      data: buildStudentSampleCsv(),
    };
  }
  return {
    fileName: 'contoh-guru-smkkj.xlsx',
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    data: buildTeacherSampleXlsx(),
  };
}
