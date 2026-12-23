import type { LoadSummary } from '@/core/types';
import { formatBytes } from '@/core/text';
import { formatCount, formatMs, FILE_TYPE_LABEL } from './labels';
import { TrashIcon } from './Icons';

interface FileStripProps {
  summary: LoadSummary;
  onClear: () => void;
}

export function FileStrip({ summary, onClear }: FileStripProps) {
  const schoolLine =
    summary.meta.find((line) => line.toUpperCase().startsWith('SEKOLAH')) ?? summary.meta[0];
  const schoolLabel = schoolLine?.replace(/^SEKOLAH\s*:\s*/i, '');
  const totalMs = summary.parseMs + summary.buildMs;

  return (
    <section
      aria-label="Fail yang dimuatkan"
      className="mt-6 flex flex-col gap-4 border-y border-line py-4 sm:flex-row sm:items-end sm:justify-between"
      data-parse-ms={summary.parseMs.toFixed(1)}
      data-build-ms={summary.buildMs.toFixed(1)}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="eyebrow text-ink-soft">Fail dimuatkan</p>
          <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-medium text-brand-deep dark:text-ink">
            {FILE_TYPE_LABEL[summary.fileType]}
          </span>
          <span className="text-[11px] text-muted">
            {summary.sheetName} · header baris {summary.headerRow + 1}
          </span>
        </div>
        <p className="mt-1.5 truncate font-display text-2xl leading-tight text-ink" title={summary.fileName}>
          {summary.fileName}
        </p>
        <p className="mt-1 truncate text-xs text-muted">
          {schoolLabel ?? 'Fail diproses dalam tab ini sahaja.'} · {formatBytes(summary.bytes)}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:justify-end">
        <div>
          <p className="text-sm tabular-nums text-ink">
            {formatCount(summary.rowCount)} baris · {formatCount(summary.columns.length)} lajur
          </p>
          <p className="text-[11px] text-muted">Sedia dalam {formatMs(totalMs)}</p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-red hover:text-red"
        >
          <TrashIcon className="size-3.5" />
          Padam data
        </button>
      </div>
    </section>
  );
}
