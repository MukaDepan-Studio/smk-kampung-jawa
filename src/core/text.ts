/** Small pure helpers shared by ingest, schema, derive, filter and export. */

const DIACRITICS = /[\u0300-\u036f]/g;

/** Uppercase, strip diacritics and every non-alphanumeric character. */
export function normalizeKey(value: string): string {
  return value
    .normalize('NFKD')
    .replace(DIACRITICS, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

/** Collapse whitespace and trim. Keeps the original casing for display. */
export function cleanCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
  if (typeof value === 'boolean') return value ? 'YA' : 'TIDAK';
  if (value instanceof Date) return formatIsoDate(value.getTime());
  return String(value).replace(/\s+/g, ' ').trim();
}

/** IC numbers: trim, strip separators, uppercase. `800101-14-5678` == `800101145678`. */
export function normalizeIc(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Parse a Malaysian money cell: `1200`, `1,200.00`, `RM 1200`, `(900)`.
 * `TIADA` / `TIADA PENDAPATAN` mean zero income, not missing data.
 */
export function parseNumber(value: string): number | null {
  const raw = value.trim();
  if (!raw) return null;
  const key = normalizeKey(raw);
  if (!key) return null;
  if (key === 'TIADA' || key === 'TIDAKADA' || key === 'TIADAPENDAPATAN' || key === 'TIDAKBERPENDAPATAN') {
    return 0;
  }
  if (raw === '-' || raw === '--' || key === 'NA' || key === 'N/A') return null;
  const negative = /^\(.*\)$/.test(raw);
  const cleaned = raw.replace(/[^0-9.,-]/g, '').replace(/,/g, '');
  if (!cleaned || cleaned === '-' || cleaned === '.') return null;
  const parsed = Number.parseFloat(cleaned);
  if (!Number.isFinite(parsed)) return null;
  return negative ? -Math.abs(parsed) : parsed;
}

/** Parse `DD/MM/YYYY`, `YYYY-MM-DD`, `DD-MM-YY` and Excel serial numbers. */
export function parseDate(value: string): number | null {
  const raw = value.trim();
  if (!raw) return null;

  const serial = Number(raw);
  if (!Number.isNaN(serial) && raw.length <= 6 && serial > 20000 && serial < 80000) {
    // Excel's 1900 date system, with the usual 1900 leap-year offset.
    const ms = Math.round((serial - 25569) * 86400000);
    return Number.isFinite(ms) ? ms : null;
  }

  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(raw);
  if (iso) {
    const [, y, m, d] = iso;
    const ms = Date.UTC(Number(y), Number(m) - 1, Number(d));
    return Number.isNaN(ms) ? null : ms;
  }

  const dmy = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/.exec(raw);
  if (dmy) {
    const [, d, m, yRaw] = dmy;
    const year = Number(yRaw) < 100 ? Number(yRaw) + 2000 : Number(yRaw);
    const ms = Date.UTC(year, Number(m) - 1, Number(d));
    return Number.isNaN(ms) ? null : ms;
  }

  const parsed = Date.parse(raw);
  return Number.isNaN(parsed) ? null : parsed;
}

export function formatIsoDate(ms: number): string {
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Whole years between a birth date and the reference date. */
export function ageOn(birthMs: number, referenceMs: number): number | null {
  if (!Number.isFinite(birthMs) || !Number.isFinite(referenceMs)) return null;
  const birth = new Date(birthMs);
  const ref = new Date(referenceMs);
  let age = ref.getUTCFullYear() - birth.getUTCFullYear();
  const monthDiff = ref.getUTCMonth() - birth.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && ref.getUTCDate() < birth.getUTCDate())) age--;
  if (age < 0 || age > 120) return null;
  return age;
}

const numberFormat = new Intl.NumberFormat('ms-MY');

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** RFC 4180-safe cell. */
export function csvCell(value: string): string {
  if (/[",\r\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function csvLine(cells: string[]): string {
  return cells.map(csvCell).join(',');
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
