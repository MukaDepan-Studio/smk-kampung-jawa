/**
 * DataFilter engine contracts. Shared by the page, the worker client and the
 * worker itself. Nothing here touches the DOM and nothing leaves the browser.
 */

export type FileKind = 'student' | 'teacher' | 'generic';

export type ColumnKind = 'text' | 'number' | 'date' | 'ic' | 'phone' | 'income';

export type ColumnRole =
  | 'studentId'
  | 'name'
  | 'ic'
  | 'guardianIc1'
  | 'guardianIc2'
  | 'birthDate'
  | 'form'
  | 'class'
  | 'gender'
  | 'race'
  | 'religion'
  | 'status'
  | 'okuStatus'
  | 'okuReg'
  | 'phone'
  | 'address'
  | 'bank'
  | 'income1'
  | 'income2'
  | 'incomeGroup'
  | 'householdIncome'
  | 'age'
  | 'siblings';

export interface ColumnMeta {
  index: number;
  /** Original header text, trimmed. */
  label: string;
  /** Uppercase, punctuation-free key used for matching. */
  key: string;
  kind: ColumnKind;
  role: ColumnRole | null;
  sensitive: boolean;
  derived: boolean;
  cardinality: number;
  /** Most common values, only for non-sensitive columns with low cardinality. */
  topValues: string[];
}

export interface Thresholds {
  /** Household income below this is B40. */
  b40: number;
  /** Household income at or above this is T20. */
  t20: number;
  /** Survey year shown on screen. */
  year: number;
}

export interface DerivedStats {
  uniqueGuardians: number;
  studentsWithoutGuardianIc: number;
  guardiansWithTwoPlus: number;
  guardiansWithThreePlus: number;
  /** Households where both guardian incomes are blank. */
  incomeUnknown: number;
  /** Households where exactly one guardian income is blank. */
  incomePartial: number;
  b40: number;
  m40: number;
  t20: number;
  icGenderMismatch: number;
  ageMissing: number;
}

export type Operator =
  | 'eq'
  | 'neq'
  | 'contains'
  | 'notContains'
  | 'empty'
  | 'notEmpty'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte';

export interface FilterRule {
  id: string;
  column: number;
  op: Operator;
  value: string;
}

export type Conjunction = 'and' | 'or';

export interface EngineQuery {
  rules: FilterRule[];
  conjunction: Conjunction;
  /** Column index used for the summary table and the distinct KPI. */
  groupBy: number;
  thresholds: Thresholds;
  /** ISO date (YYYY-MM-DD) used to compute age. */
  referenceDate: string;
}

export interface GroupRow {
  label: string;
  count: number;
  percent: number;
}

export interface PreviewData {
  columns: string[];
  rows: string[][];
  shown: number;
}

export interface QueryResult {
  matched: number;
  total: number;
  percent: number;
  distinct: number;
  groupByLabel: string;
  groups: GroupRow[];
  groupsTruncated: boolean;
  preview: PreviewData;
  /** Derived statistics over the matched rows only. */
  stats: DerivedStats;
  /** Wall time spent filtering + aggregating, in milliseconds. */
  filterMs: number;
}

export interface LoadSummary {
  fileName: string;
  fileType: FileKind;
  sheetName: string;
  headerRow: number;
  rowCount: number;
  columns: ColumnMeta[];
  /** Non-empty cells found above the header row, in order. */
  meta: string[];
  parseMs: number;
  buildMs: number;
  bytes: number;
  defaultQuery: EngineQuery;
}

export type SampleKind = 'student-csv' | 'teacher-xlsx';

export type WorkerRequest =
  | {
      id: number;
      type: 'load';
      buffer: ArrayBuffer;
      fileName: string;
      thresholds: Thresholds;
      referenceDate: string;
    }
  | {
      id: number;
      type: 'load-sample';
      kind: SampleKind;
      thresholds: Thresholds;
      referenceDate: string;
    }
  | { id: number; type: 'sample-file'; kind: SampleKind }
  | { id: number; type: 'query'; query: EngineQuery }
  | {
      id: number;
      type: 'export';
      query: EngineQuery;
      rowLevel: boolean;
      includeSensitive: boolean;
    }
  | { id: number; type: 'reset' };

export interface LoadedResponse {
  id: number;
  ok: true;
  type: 'loaded';
  summary: LoadSummary;
  result: QueryResult;
}

export interface QueryResponse {
  id: number;
  ok: true;
  type: 'result';
  result: QueryResult;
  /** Time spent refreshing derived columns for new thresholds/date. */
  deriveMs: number;
}

export interface ExportResponse {
  id: number;
  ok: true;
  type: 'export';
  fileName: string;
  mime: string;
  data: string;
}

export interface SampleFileResponse {
  id: number;
  ok: true;
  type: 'sample-file';
  fileName: string;
  mime: string;
  data: string | ArrayBuffer;
}

export interface ErrorResponse {
  id: number;
  ok: false;
  error: string;
}

export type WorkerResponse =
  | LoadedResponse
  | QueryResponse
  | ExportResponse
  | SampleFileResponse
  | ErrorResponse;

export const DEFAULT_THRESHOLDS: Thresholds = { b40: 5860, t20: 12680, year: 2024 };
