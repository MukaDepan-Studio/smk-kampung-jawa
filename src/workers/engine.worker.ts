import type {
  EngineQuery,
  ExportResponse,
  LoadedResponse,
  QueryResponse,
  SampleFileResponse,
  Thresholds,
  WorkerRequest,
  WorkerResponse,
} from '../core/types';
import { parseFile } from '../core/ingest';
import { collectMeta, detectFileType, detectHeaderRow } from '../core/schema';
import { buildTable, defaultGroupBy, refreshDerived } from '../core/table';
import type { Table } from '../core/table';
import { runQuery } from '../core/filter';
import { buildRowsCsv, buildSummaryCsv, rowsFileName, summaryFileName } from '../core/export';
import { buildSampleFile } from '../core/sample';
import { normalizeKey } from '../core/text';

/**
 * DataFilter engine worker. The file bytes arrive by transfer, are parsed and
 * reduced to columnar arrays here, and never leave this worker except as
 * counts, masked preview rows, or an export the user explicitly asked for.
 */

interface WorkerScope {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
  postMessage: (message: WorkerResponse) => void;
}

const scope = globalThis as unknown as WorkerScope;

let table: Table | null = null;

interface LoadPayload {
  summary: LoadedResponse['summary'];
  result: LoadedResponse['result'];
}

function loadBuffer(
  buffer: ArrayBuffer,
  fileName: string,
  thresholds: Thresholds,
  referenceDate: string,
): LoadPayload {
  const bytes = buffer.byteLength;
  const parseStart = performance.now();
  const sheet = parseFile(buffer, fileName);
  const parseMs = performance.now() - parseStart;

  if (sheet.rows.length < 2) throw new Error('Fail ini tidak mempunyai baris data yang boleh dibaca.');

  const buildStart = performance.now();
  const header = detectHeaderRow(sheet.rows);
  const headerCells = sheet.rows[header.headerRow] ?? [];
  const detection = detectFileType(headerCells.map((cell) => normalizeKey(cell)));

  const tableResult = buildTable({
    rows: sheet.rows,
    headerRow: header.headerRow,
    fileType: detection.fileType,
    sheetName: sheet.sheetName,
    fileName,
    bytes,
    parseMs,
    meta: collectMeta(sheet.rows, header.headerRow),
    thresholds,
    referenceDate,
  });
  const buildMs = performance.now() - buildStart;
  table = tableResult;
  table.buildMs = buildMs;

  const defaultQuery: EngineQuery = {
    rules: [],
    conjunction: 'and',
    groupBy: defaultGroupBy(table),
    thresholds,
    referenceDate,
  };
  const result = runQuery(table, defaultQuery);

  return {
    summary: {
      fileName,
      fileType: table.fileType,
      sheetName: table.sheetName,
      headerRow: table.headerRow,
      rowCount: table.rowCount,
      columns: table.columns.map((column) => column.meta),
      meta: table.meta,
      parseMs,
      buildMs,
      bytes,
      defaultQuery,
    },
    result,
  };
}

function requireTable(): Table {
  if (!table) throw new Error('Tiada fail dimuatkan. Sila pilih fail terlebih dahulu.');
  return table;
}

function applyQuerySettings(current: Table, query: EngineQuery): number {
  const started = performance.now();
  current.thresholds = query.thresholds;
  current.referenceDate = query.referenceDate;
  refreshDerived(current);
  return performance.now() - started;
}

function normalizeQuery(current: Table, query: EngineQuery): EngineQuery {
  const groupBy =
    Number.isInteger(query.groupBy) && query.groupBy >= 0 && query.groupBy < current.columns.length
      ? query.groupBy
      : defaultGroupBy(current);
  return { ...query, groupBy };
}

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'Fail tidak dapat diproses. Pastikan fail CSV atau XLSX yang sah.';
}

function toBuffer(data: string | ArrayBuffer): ArrayBuffer {
  if (typeof data !== 'string') return data;
  const encoded = new TextEncoder().encode(data);
  return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
}

function handle(request: WorkerRequest): WorkerResponse {
  switch (request.type) {
    case 'load': {
      const payload = loadBuffer(request.buffer, request.fileName, request.thresholds, request.referenceDate);
      return { id: request.id, ok: true, type: 'loaded', ...payload };
    }
    case 'load-sample': {
      const sample = buildSampleFile(request.kind);
      const payload = loadBuffer(toBuffer(sample.data), sample.fileName, request.thresholds, request.referenceDate);
      return { id: request.id, ok: true, type: 'loaded', ...payload };
    }
    case 'sample-file': {
      const sample = buildSampleFile(request.kind);
      const response: SampleFileResponse = {
        id: request.id,
        ok: true,
        type: 'sample-file',
        fileName: sample.fileName,
        mime: sample.mime,
        data: sample.data,
      };
      return response;
    }
    case 'query': {
      const current = requireTable();
      const query = normalizeQuery(current, request.query);
      const deriveMs = applyQuerySettings(current, query);
      const result = runQuery(current, query);
      const response: QueryResponse = {
        id: request.id,
        ok: true,
        type: 'result',
        result,
        deriveMs,
      };
      return response;
    }
    case 'export': {
      const current = requireTable();
      const query = normalizeQuery(current, request.query);
      applyQuerySettings(current, query);
      const result = runQuery(current, query);

      let data: string;
      let fileName: string;
      if (request.rowLevel) {
        const rows = buildRowsCsv(current, query, request.includeSensitive);
        data = rows.csv;
        fileName = rowsFileName();
      } else {
        data = buildSummaryCsv(current, query, result, result.stats);
        fileName = summaryFileName();
      }
      const response: ExportResponse = {
        id: request.id,
        ok: true,
        type: 'export',
        fileName,
        mime: 'text/csv;charset=utf-8',
        data,
      };
      return response;
    }
    case 'reset':
      table = null;
      return { id: request.id, ok: false, error: 'Data dipadam.' };
    default:
      return { id: (request as { id: number }).id, ok: false, error: 'Permintaan tidak dikenali.' };
  }
}

scope.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const request = event.data;
  if (!request || typeof request !== 'object') return;
  if (request.type === 'reset') {
    table = null;
    return;
  }
  try {
    const response = handle(request);
    scope.postMessage(response);
  } catch (error) {
    scope.postMessage({ id: request.id, ok: false, error: errorMessage(error) });
  }
};
