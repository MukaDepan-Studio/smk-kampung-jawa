import type {
  EngineQuery,
  ExportResponse,
  LoadedResponse,
  QueryResponse,
  SampleFileResponse,
  SampleKind,
  Thresholds,
  WorkerRequest,
  WorkerResponse,
} from './types';

interface Pending {
  resolve: (response: WorkerResponse) => void;
  reject: (error: Error) => void;
}

/** Thin promise wrapper around the DataFilter worker. */
export class EngineClient {
  private readonly worker: Worker;
  private seq = 0;
  private readonly pending = new Map<number, Pending>();

  constructor() {
    this.worker = new Worker(new URL('../workers/engine.worker.ts', import.meta.url), {
      type: 'module',
      name: 'datafilter-engine',
    });
    this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const response = event.data;
      const entry = this.pending.get(response.id);
      if (!entry) return;
      this.pending.delete(response.id);
      entry.resolve(response);
    };
    this.worker.onerror = (event) => {
      const error = new Error(event.message || 'Enjin data berhenti tanpa sebab.');
      this.pending.forEach((entry) => entry.reject(error));
      this.pending.clear();
    };
  }

  private request<T extends WorkerResponse>(
    build: (id: number) => WorkerRequest,
    transfer: Transferable[] = [],
  ): Promise<T> {
    const id = (this.seq += 1);
    const message = build(id);
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, {
        resolve: (response) => {
          if (!response.ok) {
            reject(new Error(response.error));
            return;
          }
          resolve(response as T);
        },
        reject,
      });
      this.worker.postMessage(message, transfer);
    });
  }

  load(
    buffer: ArrayBuffer,
    fileName: string,
    thresholds: Thresholds,
    referenceDate: string,
  ): Promise<LoadedResponse> {
    return this.request<LoadedResponse>(
      (id) => ({ id, type: 'load', buffer, fileName, thresholds, referenceDate }),
      [buffer],
    );
  }

  loadSample(kind: SampleKind, thresholds: Thresholds, referenceDate: string): Promise<LoadedResponse> {
    return this.request<LoadedResponse>((id) => ({ id, type: 'load-sample', kind, thresholds, referenceDate }));
  }

  sampleFile(kind: SampleKind): Promise<SampleFileResponse> {
    return this.request<SampleFileResponse>((id) => ({ id, type: 'sample-file', kind }));
  }

  query(query: EngineQuery): Promise<QueryResponse> {
    return this.request<QueryResponse>((id) => ({ id, type: 'query', query }));
  }

  exportCsv(query: EngineQuery, rowLevel: boolean, includeSensitive: boolean): Promise<ExportResponse> {
    return this.request<ExportResponse>((id) => ({ id, type: 'export', query, rowLevel, includeSensitive }));
  }

  reset(): void {
    this.worker.postMessage({ id: 0, type: 'reset' } satisfies WorkerRequest);
  }

  dispose(): void {
    this.pending.forEach((entry) => entry.reject(new Error('Enjin data ditutup.')));
    this.pending.clear();
    this.worker.terminate();
  }
}
