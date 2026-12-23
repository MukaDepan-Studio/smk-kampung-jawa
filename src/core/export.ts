import type { DerivedStats, EngineQuery, QueryResult } from './types';
import type { Table } from './table';
import { describeFile } from './table';
import { matchesFor } from './filter';
import { maskValue } from './mask';
import { describeRules } from './queryText';
import { csvLine } from './text';

/** Summary export is counts only. Row-level export only behind the dialog. */

function localDateStamp(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function metaColumns(table: Table) {
  return table.columns.map((column) => column.meta);
}

export function summaryFileName(): string {
  return `ringkasan-datafilter-${localDateStamp()}.csv`;
}

export function rowsFileName(): string {
  return `baris-datafilter-${localDateStamp()}.csv`;
}

export function buildSummaryCsv(table: Table, query: EngineQuery, result: QueryResult, derived: DerivedStats): string {
  const sentence = describeRules(query.rules, metaColumns(table), query.conjunction);
  const lines: string[] = [];

  lines.push(csvLine(['DataFilter SMKKJ — Ringkasan']));
  lines.push(csvLine(['Fail', table.fileName]));
  lines.push(csvLine(['Jenis fail', describeFile(table)]));
  lines.push(csvLine(['Helaian', table.sheetName]));
  lines.push(csvLine(['Jumlah baris dalam fail', String(result.total)]));
  lines.push(csvLine(['Penapis', sentence]));
  lines.push(csvLine(['Baris dipadankan', String(result.matched)]));
  lines.push(csvLine(['Peratus daripada jumlah', `${result.percent.toFixed(1)}%`]));
  lines.push(csvLine(['Kumpulan', result.groupByLabel]));
  lines.push(csvLine(['Nilai unik', String(result.distinct)]));
  lines.push('');
  lines.push(csvLine(['Kumpulan mengikut', result.groupByLabel]));
  lines.push(csvLine(['Label', 'Bilangan', 'Peratus']));
  for (const group of result.groups) {
    lines.push(csvLine([group.label, String(group.count), `${group.percent.toFixed(1)}%`]));
  }
  if (result.groupsTruncated) {
    lines.push(csvLine(['Nota', 'Hanya 100 kumpulan teratas disenaraikan.']));
  }

  lines.push('');
  lines.push(csvLine(['Medan terbitan']));
  lines.push(csvLine(['Penjaga unik (kedua-dua lajur IC)', String(derived.uniqueGuardians)]));
  lines.push(csvLine(['Murid tanpa IC penjaga', String(derived.studentsWithoutGuardianIc)]));
  lines.push(csvLine(['Penjaga dengan 2 anak atau lebih', String(derived.guardiansWithTwoPlus)]));
  lines.push(csvLine(['Penjaga dengan 3 anak atau lebih', String(derived.guardiansWithThreePlus)]));
  lines.push(csvLine(['Pendapatan tidak diketahui', String(derived.incomeUnknown)]));
  lines.push(csvLine(['Pendapatan tidak lengkap', String(derived.incomePartial)]));
  lines.push(csvLine(['B40', String(derived.b40)]));
  lines.push(csvLine(['M40', String(derived.m40)]));
  lines.push(csvLine(['T20', String(derived.t20)]));
  lines.push(csvLine(['Percanggahan jantina IC', String(derived.icGenderMismatch)]));
  lines.push(csvLine(['Ambang B40 (RM)', String(query.thresholds.b40)]));
  lines.push(csvLine(['Ambang T20 (RM)', String(query.thresholds.t20)]));
  lines.push(csvLine(['Sumber ambang', `DOSM ${query.thresholds.year}`]));
  lines.push(csvLine(['Tarikh rujukan umur', query.referenceDate]));
  lines.push('');
  lines.push(csvLine(['Nota', 'Ringkasan ini mengandungi kiraan sahaja. Tiada nama, IC atau alamat.']));
  lines.push(csvLine(['Dijana', new Date().toISOString()]));

  return lines.join('\r\n');
}

export function buildRowsCsv(table: Table, query: EngineQuery, includeSensitive: boolean): { csv: string; matched: number } {
  const mask = matchesFor(table, query);
  const columns = table.columns;
  const lines: string[] = [];

  lines.push(csvLine(columns.map((column) => column.meta.label)));
  let matched = 0;

  for (let i = 0; i < table.rowCount; i += 1) {
    if (!mask[i]) continue;
    matched += 1;
    const cells = columns.map((column) => {
      const code = column.codes[i];
      const raw = code >= 0 ? column.dict[code] : '';
      if (!includeSensitive && column.meta.sensitive) {
        return maskValue(column.meta.kind, column.meta.role, raw);
      }
      return raw;
    });
    lines.push(csvLine(cells));
  }

  return { csv: lines.join('\r\n'), matched };
}
