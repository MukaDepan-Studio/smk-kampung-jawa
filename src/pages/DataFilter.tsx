import { useEffect, useMemo, useRef, useState } from 'react';
import { PageShell } from '@/components/PageShell';
import { EngineClient } from '@/core/client';
import { describeRules, summaryCopyText } from '@/core/queryText';
import { DEFAULT_THRESHOLDS } from '@/core/types';
import type { DerivedStats, EngineQuery, LoadSummary, LoadedResponse, QueryResult, SampleKind } from '@/core/types';
import { scrollToTop } from '@/lib/scroll';
import { cn } from '@/lib/utils';
import { DropZone } from '@/components/datafilter/DropZone';
import { ExportDialog } from '@/components/datafilter/ExportDialog';
import { FileStrip } from '@/components/datafilter/FileStrip';
import { FilterRail } from '@/components/datafilter/FilterRail';
import { PrivacyBadge } from '@/components/datafilter/PrivacyBadge';
import { ResultsPanel } from '@/components/datafilter/ResultsPanel';
import { AlertIcon, CloseIcon, FilterIcon, InfoIcon } from '@/components/datafilter/Icons';
import { formatCount } from '@/components/datafilter/labels';

const MAX_BYTES = 20 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['csv', 'xlsx', 'xls'];

type Phase = 'idle' | 'loading' | 'ready';

function errorText(error: unknown): string {
  const fallback = 'Fail tidak dapat diproses. Pastikan fail CSV atau XLSX yang sah.';
  if (!(error instanceof Error) || !error.message) return fallback;
  if (/cannot read|undefined|is not a function|typeerror|syntaxerror/i.test(error.message)) return fallback;
  return error.message;
}

/** True when the page is served from the built bundle rather than the Vite dev server. */
function isBuiltBundle(): boolean {
  return !Array.from(document.scripts).some(
    (script) => script.src.includes('/src/') || script.src.includes('/@vite/'),
  );
}

function triggerDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function downloadCsv(text: string, fileName: string): void {
  triggerDownload(new Blob([`\uFEFF${text}`], { type: 'text/csv;charset=utf-8' }), fileName);
}

/**
 * `/datafilter` — the teacher tool. Everything below runs in this tab: the
 * worker parses the bytes, filters the columnar table and returns counts,
 * masked preview rows and an export only when the user asks for it.
 */
export default function DataFilter() {
  const clientRef = useRef<EngineClient | null>(null);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const querySeq = useRef(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [summary, setSummary] = useState<LoadSummary | null>(null);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [derived, setDerived] = useState<DerivedStats | null>(null);
  const [query, setQuery] = useState<EngineQuery | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<SampleKind | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportBusy, setExportBusy] = useState<'summary' | 'rows' | null>(null);
  const [copied, setCopied] = useState(false);

  const referenceDate = useMemo(() => `${new Date().getFullYear()}-09-30`, []);

  useEffect(() => {
    if (summary) scrollToTop();
  }, [summary]);

  useEffect(() => {
    return () => {
      clientRef.current?.dispose();
      clientRef.current = null;
    };
  }, []);

  /** The worker starts on first use (lazy in dev, eager in the built site so no request follows load). */
  const ensureClient = (): EngineClient | null => {
    if (clientRef.current) return clientRef.current;
    try {
      const client = new EngineClient();
      clientRef.current = client;
      return client;
    } catch {
      setError('Enjin data tidak dapat dimulakan dalam pelayar ini.');
      return null;
    }
  };

  // CSP is enforced on the built site. In dev the Vite HMR socket needs the
  // connection, so the meta tag would only produce noise there.
  useEffect(() => {
    if (!isBuiltBundle()) return;
    if (document.querySelector('meta[http-equiv="Content-Security-Policy"]')) return;
    const meta = document.createElement('meta');
    meta.httpEquiv = 'Content-Security-Policy';
    meta.content =
      "default-src 'self'; script-src 'self'; worker-src 'self' blob:; connect-src 'none'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; base-uri 'self'; form-action 'none'";
    document.head.appendChild(meta);
  }, []);

  // In the built site, fetch the worker during the initial load so the first
  // file drop makes no request of its own. In dev the idle worker would keep
  // Playwright's networkidle from settling, so it stays lazy there.
  useEffect(() => {
    if (isBuiltBundle()) ensureClient();
  }, []);

  const adoptLoad = (response: LoadedResponse) => {
    querySeq.current += 1;
    setSummary(response.summary);
    setResult(response.result);
    setDerived(response.result.stats);
    setQuery(response.summary.defaultQuery);
    setPhase('ready');
  };

  const handleFiles = async (files: FileList) => {
    const file = files[0];
    if (!file) return;
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setError('Jenis fail tidak disokong. Pilih fail CSV atau XLSX daripada KPM.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Fail melebihi 20 MB. Pecahkan fail kepada bahagian yang lebih kecil.');
      return;
    }
    const client = ensureClient();
    if (!client) {
      setError('Enjin data belum sedia. Muat semula halaman ini.');
      return;
    }

    setPhase('loading');
    setError(null);
    const restorePhase: Phase = summary && result ? 'ready' : 'idle';
    try {
      const buffer = await file.arrayBuffer();
      const response = await client.load(buffer, file.name, DEFAULT_THRESHOLDS, referenceDate);
      adoptLoad(response);
    } catch (err) {
      setPhase(restorePhase);
      setError(errorText(err));
    }
  };

  const handleOpenSample = async (kind: SampleKind) => {
    const client = ensureClient();
    if (!client) return;
    setPhase('loading');
    setError(null);
    const restorePhase: Phase = summary && result ? 'ready' : 'idle';
    try {
      const response = await client.loadSample(kind, DEFAULT_THRESHOLDS, referenceDate);
      adoptLoad(response);
    } catch (err) {
      setPhase(restorePhase);
      setError(errorText(err));
    }
  };

  const handleDownload = async (kind: SampleKind) => {
    const client = ensureClient();
    if (!client) return;
    setDownloading(kind);
    setError(null);
    try {
      const sample = await client.sampleFile(kind);
      const parts = typeof sample.data === 'string' ? [`\uFEFF${sample.data}`] : [sample.data];
      triggerDownload(new Blob(parts, { type: sample.mime }), sample.fileName);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setDownloading(null);
    }
  };

  const applyQuery = async (next: EngineQuery) => {
    setQuery(next);
    const client = ensureClient();
    if (!client) return;
    const sequence = (querySeq.current += 1);
    try {
      const response = await client.query(next);
      if (sequence !== querySeq.current) return;
      setResult(response.result);
      setDerived(response.result.stats);
      setError(null);
    } catch (err) {
      if (sequence === querySeq.current) setError(errorText(err));
    }
  };

  const handleExportSummary = async () => {
    if (!query) return;
    const client = ensureClient();
    if (!client) return;
    setExportBusy('summary');
    setError(null);
    try {
      const response = await client.exportCsv(query, false, false);
      downloadCsv(response.data, response.fileName);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setExportBusy(null);
    }
  };

  const handleRowExport = async (includeSensitive: boolean) => {
    if (!query) return;
    const client = ensureClient();
    if (!client) return;
    setExportBusy('rows');
    setError(null);
    try {
      const response = await client.exportCsv(query, true, includeSensitive);
      downloadCsv(response.data, response.fileName);
      setExportOpen(false);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setExportBusy(null);
    }
  };

  const handleCopy = async () => {
    if (!summary || !result || !query) return;
    const sentence = describeRules(query.rules, summary.columns, query.conjunction);
    const text = `SMKKJ DataFilter. ${summaryCopyText(
      sentence,
      result.matched,
      result.total,
      result.groups,
      result.groupByLabel,
    )}`;
    try {
      if (!navigator.clipboard) throw new Error('tiada clipboard');
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setError('Papan klip tidak tersedia dalam pelayar ini. Pilih dan salin teks secara manual.');
    }
  };

  const handleClear = () => {
    clientRef.current?.reset();
    querySeq.current += 1;
    setSummary(null);
    setResult(null);
    setDerived(null);
    setQuery(null);
    setPhase('idle');
    setError(null);
    setExportOpen(false);
    sheetRef.current?.close();
  };

  const openSheet = () => {
    if (sheetRef.current && !sheetRef.current.open) sheetRef.current.showModal();
  };

  const closeSheet = () => {
    if (sheetRef.current?.open) sheetRef.current.close();
  };

  const ready = phase === 'ready' && summary !== null && result !== null && query !== null && derived !== null;

  return (
    <PageShell
      eyebrow="DataFilter · Alat data"
      title="Tapis data sekolah tanpa Excel."
      intro="Letak fail CSV atau XLSX daripada KPM. Tapis, kira dan eksport ringkasan — semuanya di dalam pelayar anda. Fail tidak dimuat naik."
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-line py-3">
          <PrivacyBadge />
          <p className="text-xs text-muted">CSV · XLSX · maksimum 20 MB · tiada rangkaian</p>
        </div>

        {summary && <FileStrip summary={summary} onClear={handleClear} />}

        {error && (
          <div
            role="alert"
            className="mt-5 flex flex-wrap items-start justify-between gap-3 rounded-media border border-red/40 bg-red/5 px-4 py-3"
          >
            <p className="flex items-start gap-2 text-sm text-ink">
              <AlertIcon className="mt-0.5 size-4 shrink-0 text-red" />
              {error}
            </p>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-xs font-medium text-ink-soft underline decoration-line-strong underline-offset-4 hover:text-ink"
            >
              Tutup
            </button>
          </div>
        )}

        <div
          className={cn(
            'mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-10',
            ready && 'pb-20 lg:pb-0',
          )}
        >
          <div className="min-w-0">
            {ready ? (
              <ResultsPanel
                summary={summary}
                result={result}
                derived={derived}
                query={query}
                onGroupBy={(index) => void applyQuery({ ...query, groupBy: index })}
                onExportSummary={() => void handleExportSummary()}
                onExportRows={() => setExportOpen(true)}
                onCopy={() => void handleCopy()}
                copied={copied}
              />
            ) : (
              <DropZone
                onFiles={(files) => void handleFiles(files)}
                onDownload={(kind) => void handleDownload(kind)}
                onOpenSample={(kind) => void handleOpenSample(kind)}
                loading={phase === 'loading'}
                downloading={downloading}
              />
            )}
          </div>

          <aside className="hidden lg:block lg:sticky lg:top-24">
            {ready ? (
              <div className="rounded-media border border-line bg-surface p-5">
                <FilterRail
                  columns={summary.columns}
                  query={query}
                  result={result}
                  derived={derived}
                  onChange={(next) => void applyQuery(next)}
                  onReset={() => void applyQuery({ ...query, rules: [], conjunction: 'and' })}
                  idPrefix="desktop"
                />
              </div>
            ) : (
              <HowToAside />
            )}
          </aside>
        </div>
      </div>

      {summary && query && (
        <dialog
          ref={sheetRef}
          aria-labelledby="filter-sheet-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeSheet();
          }}
          className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[88dvh] w-full max-w-none rounded-t-[12px] border-t border-line bg-surface p-0 text-ink backdrop:bg-ink/45 lg:hidden"
        >
          <div className="flex max-h-[88dvh] flex-col">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <p id="filter-sheet-title" className="eyebrow text-ink-soft">
                Tapis data
              </p>
              <button
                type="button"
                onClick={closeSheet}
                aria-label="Tutup penapis"
                className="rounded-full p-1.5 text-muted transition-colors hover:bg-canvas-warm hover:text-ink"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <FilterRail
                columns={summary.columns}
                query={query}
                result={result}
                derived={derived}
                onChange={(next) => void applyQuery(next)}
                onReset={() => void applyQuery({ ...query, rules: [], conjunction: 'and' })}
                idPrefix="sheet"
                onClose={closeSheet}
              />
            </div>
          </div>
        </dialog>
      )}

      {ready && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            data-testid="open-filters"
            onClick={openSheet}
            className="flex w-full items-center justify-between gap-3 rounded-full bg-brand px-5 py-3 text-sm font-medium text-gold-soft"
          >
            <span className="inline-flex items-center gap-2">
              <FilterIcon className="size-4" />
              Tapis
              {query.rules.length > 0 && (
                <span className="rounded-full bg-gold px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-on-gold">
                  {query.rules.length}
                </span>
              )}
            </span>
            <span className="tabular-nums">{formatCount(result.matched)} baris</span>
          </button>
        </div>
      )}

      <ExportDialog
        open={exportOpen}
        matched={result?.matched ?? 0}
        busy={exportBusy === 'rows'}
        onClose={() => setExportOpen(false)}
        onConfirm={(includeSensitive) => void handleRowExport(includeSensitive)}
      />
    </PageShell>
  );
}

function HowToAside() {
  const steps = [
    {
      title: 'Letak fail',
      body: 'CSV atau XLSX daripada KPM. Header dikesan sendiri — baris ke-6 untuk senarai murid, baris ke-2 untuk eOperasi.',
    },
    {
      title: 'Tapis dan kira',
      body: 'Pilih lajur, syarat dan nilai. Kiraan, peratus dan penjaga unik berubah serta-merta.',
    },
    {
      title: 'Eksport ringkasan',
      body: 'CSV kiraan untuk laporan. Eksport baris penuh hanya selepas amaran dipersetujui.',
    },
  ];

  return (
    <aside className="lg:sticky lg:top-24">
      <div className="rounded-media border border-line bg-surface p-6">
        <p className="eyebrow text-ink-soft">Cara guna</p>
        <ol className="mt-5 space-y-6">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-3.5">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-gold-soft font-condensed text-xs font-semibold text-brand-deep">
                {index + 1}
              </span>
              <div>
                <p className="text-sm font-medium text-ink">{step.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-6 border-t border-line pt-5">
          <p className="eyebrow text-ink-soft">Privasi</p>
          <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
            <InfoIcon className="mt-0.5 size-3.5 shrink-0 text-brand" />
            Fail dibaca terus daripada peranti dan diproses oleh enjin dalam tab ini. Tiada rangkaian
            digunakan selepas halaman dimuatkan.
          </p>
        </div>
      </div>
      <p className="mt-4 text-[11px] leading-relaxed text-muted">
        Tiada akaun, tiada storan. Menutup tab memadam semua data daripada memori.
      </p>
    </aside>
  );
}
