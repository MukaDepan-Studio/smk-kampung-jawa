import type { FileKind } from './types';
import { normalizeKey } from './text';

/**
 * Header detection and file-type fingerprints for KPM exports.
 *
 * The student export is 61 columns with the header on row 6 (rows 1–5 are
 * title and school metadata). The eOperasi teacher export has the header on
 * row 2. Some headers are fused words (`GRED JAWATANHAKIKI`), so every key is
 * normalised to uppercase without spaces or punctuation before matching.
 */

/** Known header labels. Used only for scoring a candidate header row. */
const KNOWN_HEADERS = new Set<string>([
  // identity
  'IDMURID',
  'IDPELAJAR',
  'NAMA',
  'NAMAMURID',
  'NAMAPENUH',
  'NOPENGENALAN',
  'NOKADPENGENALAN',
  'NOKP',
  'KP',
  'KPUTAMA',
  'JENISPENGENALAN',
  'TARIKHLAHIR',
  // placement
  'STATUSPENGAJIAN',
  'STATUSMURID',
  'TAHUNTINGKATAN',
  'TAHUN',
  'TINGKATAN',
  'NAMAKELAS',
  'KELAS',
  'JENISKELAS',
  'KETERANGANALIRAN',
  'ALIRAN',
  'NAMAGURUKELAS',
  'GURUKELAS',
  // demographics
  'JANTINA',
  'GENDER',
  'KAUM',
  'BANGSA',
  'AGAMA',
  'WARGANEGARA',
  // welfare
  'STATUSOKU',
  'KATEGORIKETIDAKUPAYAAN',
  'NOPENDAFTARANOKU',
  'STATUSYATIM',
  'STATUSASRAMA',
  'TANGGUNGAN',
  // guardians
  'NOPENGENALANPENJAGA1',
  'NOPENGENALANPENJAGA2',
  'NOKPPENJAGA1',
  'NOKPPENJAGA2',
  'HUBUNGAN',
  'PEKERJAAN',
  'PENDAPATANPENJAGA1',
  'PENDAPATANPENJAGA2',
  'PENDAPATAN',
  // location and contact
  'DAERAH',
  'NEGERI',
  'POSKOD',
  'NOTELEFON',
  'NOTELEFONBIMBIT',
  'TELEFON',
  'ALAMAT',
  'NOAKAUNBANK',
  'AKAUNBANK',
  'EMEL',
  'EMAIL',
  // teacher
  'JAWATAN',
  'GREDJAWATANHAKIKI',
  'GREDJAWATANSEMASA',
  'STATUSSANDANG',
  'TARAFJAWATAN',
  'STATUSJAWATAN',
  'OPS1',
  'OPS2',
  'OPS3',
  'SA1',
  'SA2',
  'SA3',
  'OPSYENDOMINAN',
  'KEDUDUKANGURU',
  'BIL',
]);

const STUDENT_KEYS = ['IDMURID', 'IDPELAJAR', 'NOPENGENALAN', 'NOPENGENALANPENJAGA1', 'TAHUNTINGKATAN', 'STATUSPENGAJIAN', 'NAMAKELAS'];
const TEACHER_KEYS = ['KPUTAMA', 'JAWATAN', 'GREDJAWATANHAKIKI', 'GREDJAWATANSEMASA', 'STATUSSANDANG', 'KEDUDUKANGURU', 'OPSYENDOMINAN'];

function isPlausibleHeader(cell: string): boolean {
  const key = normalizeKey(cell);
  if (!key || key.length > 64) return false;
  if (/^\d+$/.test(key)) return false;
  return true;
}

export interface HeaderDetection {
  headerRow: number;
  score: number;
  confident: boolean;
}

/**
 * Scan the first 20 rows and pick the row with the strongest header signal.
 * Recognised labels weigh 4; any short non-numeric label weighs 1 (so a
 * generic export still finds a header). Needs at least two recognised labels
 * unless nothing else scores.
 */
export function detectHeaderRow(rows: string[][]): HeaderDetection {
  const limit = Math.min(rows.length, 20);
  let bestRow = 0;
  let bestScore = -1;
  let bestKnown = 0;

  for (let r = 0; r < limit; r += 1) {
    const row = rows[r] ?? [];
    let known = 0;
    let plausible = 0;
    for (const cell of row) {
      if (!isPlausibleHeader(cell)) continue;
      plausible += 1;
      if (KNOWN_HEADERS.has(normalizeKey(cell))) known += 1;
    }
    if (plausible === 0) continue;
    const score = known * 4 + plausible;
    if (known >= 2 && score > bestScore) {
      bestRow = r;
      bestScore = score;
      bestKnown = known;
    }
  }

  if (bestScore > 0) {
    return { headerRow: bestRow, score: bestScore, confident: bestKnown >= 2 };
  }

  // Generic fallback: the first row with the most labelled, least numeric cells.
  let fallbackRow = 0;
  let fallbackScore = -1;
  for (let r = 0; r < limit; r += 1) {
    const row = rows[r] ?? [];
    let plausible = 0;
    let numeric = 0;
    for (const cell of row) {
      if (!cell.trim()) continue;
      if (/^-?\d+([.,]\d+)?$/.test(cell.trim())) numeric += 1;
      else plausible += 1;
    }
    const score = plausible - numeric;
    if (score > fallbackScore) {
      fallbackRow = r;
      fallbackScore = score;
    }
  }
  return { headerRow: fallbackRow, score: 0, confident: false };
}

export interface FileTypeDetection {
  fileType: FileKind;
  studentScore: number;
  teacherScore: number;
}

export function detectFileType(headerKeys: string[]): FileTypeDetection {
  const set = new Set(headerKeys);
  let studentScore = 0;
  let teacherScore = 0;
  for (const key of STUDENT_KEYS) if (set.has(key)) studentScore += 1;
  for (const key of TEACHER_KEYS) if (set.has(key)) teacherScore += 1;

  if (set.has('IDMURID') || set.has('IDPELAJAR')) studentScore += 3;
  if (set.has('KPUTAMA')) teacherScore += 3;
  if (set.has('GREDJAWATANHAKIKI')) teacherScore += 2;
  if (set.has('NOPENGENALANPENJAGA1')) studentScore += 2;

  let fileType: FileKind = 'generic';
  if (studentScore > 0 && studentScore >= teacherScore) fileType = 'student';
  else if (teacherScore > 0) fileType = 'teacher';

  return { fileType, studentScore, teacherScore };
}

/** Metadata rows: every non-empty cell above the header, in reading order. */
export function collectMeta(rows: string[][], headerRow: number): string[] {
  const meta: string[] = [];
  for (let r = 0; r < headerRow; r += 1) {
    for (const cell of rows[r] ?? []) {
      const value = cell.trim();
      if (value && meta.length < 8) meta.push(value);
    }
  }
  return meta;
}
