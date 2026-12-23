import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { cleanCell } from './text';

/** CSV via Papa Parse, XLSX via SheetJS. Runs inside the worker only. */

export interface RawSheet {
  sheetName: string;
  rows: string[][];
}

export function decodeText(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let text = new TextDecoder('utf-8').decode(bytes);
  // KPM exports are usually UTF-8, but older files arrive in Windows-1252.
  if (text.includes('\uFFFD')) {
    try {
      const fallback = new TextDecoder('windows-1252').decode(bytes);
      if (!fallback.includes('\uFFFD')) text = fallback;
    } catch {
      // TextDecoder always knows windows-1252 in target browsers; ignore if not.
    }
  }
  return text.replace(/^\uFEFF/, '');
}

function trimRows(rows: string[][]): string[][] {
  let end = rows.length;
  while (end > 0 && rows[end - 1].every((cell) => cell.trim() === '')) end -= 1;
  return rows.slice(0, end);
}

export function parseCsv(buffer: ArrayBuffer): RawSheet {
  const text = decodeText(buffer);
  const parsed = Papa.parse<string[]>(text, {
    skipEmptyLines: 'greedy',
    dynamicTyping: false,
  });
  if (parsed.errors.length > 0) {
    const fatal = parsed.errors.find((error) => error.type === 'Quotes' || error.type === 'Delimiter');
    if (fatal && parsed.data.length === 0) {
      throw new Error('Fail CSV tidak dapat dihurai. Semak pemisah dan tanda petikan.');
    }
  }
  const rows = parsed.data.map((row) => row.map((cell) => cleanCell(cell)));
  return { sheetName: 'CSV', rows: trimRows(rows) };
}

export function parseXlsx(buffer: ArrayBuffer): RawSheet {
  const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array', cellDates: false });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) throw new Error('Fail XLSX tidak mempunyai helaian.');
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) throw new Error('Helaian pertama tidak dapat dibaca.');

  const raw = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    raw: false,
    blankrows: false,
  });
  const rows = raw.map((row) => (Array.isArray(row) ? row.map((cell) => cleanCell(cell)) : []));
  return { sheetName, rows: trimRows(rows) };
}

function looksLikeZip(buffer: ArrayBuffer): boolean {
  const head = new Uint8Array(buffer, 0, Math.min(4, buffer.byteLength));
  return head[0] === 0x50 && head[1] === 0x4b;
}

export function parseFile(buffer: ArrayBuffer, fileName: string): RawSheet {
  if (buffer.byteLength === 0) throw new Error('Fail kosong. Pilih fail CSV atau XLSX yang mempunyai data.');
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls') || looksLikeZip(buffer)) return parseXlsx(buffer);
  if (lower.endsWith('.csv') || lower.endsWith('.txt')) return parseCsv(buffer);
  throw new Error('Jenis fail tidak disokong. Gunakan fail CSV atau XLSX.');
}
