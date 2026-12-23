import { useRef, useState } from 'react';
import type { SampleKind } from '@/core/types';
import { DownloadIcon, UploadIcon } from './Icons';

interface DropZoneProps {
  onFiles: (files: FileList) => void;
  onDownload: (kind: SampleKind) => void;
  onOpenSample: (kind: SampleKind) => void;
  loading: boolean;
  downloading: SampleKind | null;
}

const ACCEPT = '.csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export function DropZone({ onFiles, onDownload, onOpenSample, loading, downloading }: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const openPicker = () => {
    if (loading) return;
    inputRef.current?.click();
  };

  return (
    <section aria-labelledby="dropzone-heading">
      <div
        role="button"
        tabIndex={loading ? -1 : 0}
        aria-label="Pilih fail CSV atau XLSX, atau seret fail ke sini"
        aria-describedby="dropzone-hint"
        data-drag={dragging ? 'true' : 'false'}
        onClick={openPicker}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openPicker();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!loading) setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!loading && event.dataTransfer.files.length > 0) onFiles(event.dataTransfer.files);
        }}
        className={[
          'group relative flex min-h-[430px] cursor-pointer flex-col items-center justify-center gap-5 rounded-media',
          'border border-dashed border-line-strong bg-surface/55 px-6 py-14 text-center sm:min-h-[470px] sm:px-10',
          'transition-colors duration-200 ease-[cubic-bezier(0.215,0.61,0.355,1)]',
          'hover:border-brand hover:bg-surface data-[drag=true]:border-brand data-[drag=true]:bg-brand-soft/70',
        ].join(' ')}
      >
        <CornerTicks />

        <span className="grid size-16 place-items-center rounded-full border border-line bg-canvas-warm text-brand transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:-translate-y-0.5">
          {loading ? (
            <span
              className="size-6 animate-spin rounded-full border-2 border-brand/25 border-t-brand"
              aria-hidden="true"
            />
          ) : (
            <UploadIcon className="size-7" />
          )}
        </span>

        <div>
          <h2 id="dropzone-heading" className="display-condensed text-4xl text-ink sm:text-5xl">
            {loading ? 'Memproses fail' : 'Lepaskan fail di sini'}
          </h2>
          <p id="dropzone-hint" className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">
            {loading
              ? 'Fail sedang dihurai dalam tab ini. Tiada data dihantar keluar.'
              : 'Seret fail CSV atau XLSX daripada KPM ke ruang ini, atau klik untuk memilih fail. Saiz maksimum 20 MB.'}
          </p>
        </div>

        <span className="inline-flex min-h-10 items-center gap-2.5 rounded-full border border-line bg-surface px-5 py-2 text-sm font-medium text-ink">
          Pilih fail
          <span className="text-muted" aria-hidden="true">
            ↗
          </span>
        </span>

        <p className="text-xs text-muted">CSV · XLSX · diproses dalam pelayar</p>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            if (event.target.files && event.target.files.length > 0) onFiles(event.target.files);
            event.target.value = '';
          }}
        />
      </div>

      <div className="mt-8">
        <p className="eyebrow">Fail contoh · data sintetik</p>
        <div className="mt-3 flex flex-wrap items-stretch gap-3">
          <SampleButton
            label="Muat turun contoh CSV"
            detail="3,000 murid"
            busy={downloading === 'student-csv'}
            onClick={() => onDownload('student-csv')}
            testId="download-sample-csv"
          />
          <SampleButton
            label="Muat turun contoh XLSX"
            detail="118 guru"
            busy={downloading === 'teacher-xlsx'}
            onClick={() => onDownload('teacher-xlsx')}
            testId="download-sample-xlsx"
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <button
            type="button"
            data-testid="open-sample-csv"
            onClick={() => onOpenSample('student-csv')}
            className="text-xs font-medium text-brand underline decoration-brand/30 underline-offset-4 transition-colors hover:text-brand-deep"
          >
            Buka contoh CSV terus
          </button>
          <button
            type="button"
            data-testid="open-sample-xlsx"
            onClick={() => onOpenSample('teacher-xlsx')}
            className="text-xs font-medium text-brand underline decoration-brand/30 underline-offset-4 transition-colors hover:text-brand-deep"
          >
            Buka contoh XLSX terus
          </button>
        </div>
        <p className="mt-4 max-w-lg text-xs leading-relaxed text-muted">
          Fail contoh dijana dalam kod, bukan data sekolah sebenar. Gunakannya untuk mencuba penapis,
          kiraan dan eksport sebelum memuatkan fail KPM anda sendiri.
        </p>
      </div>
    </section>
  );
}

function SampleButton({
  label,
  detail,
  busy,
  onClick,
  testId,
}: {
  label: string;
  detail: string;
  busy: boolean;
  onClick: () => void;
  testId: string;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      disabled={busy}
      className="inline-flex min-h-12 items-center gap-3 rounded-input border border-line bg-surface px-4 py-2.5 text-left transition-colors hover:border-ink-soft disabled:opacity-60"
    >
      <DownloadIcon className={busy ? 'size-4 animate-pulse text-muted' : 'size-4 text-brand'} />
      <span>
        <span className="block text-sm font-medium text-ink">{busy ? 'Menyediakan…' : label}</span>
        <span className="block text-xs text-muted">{detail} · fail sintetik</span>
      </span>
    </button>
  );
}

function CornerTicks() {
  const corners = [
    'left-3 top-3 border-l border-t',
    'right-3 top-3 border-r border-t',
    'left-3 bottom-3 border-l border-b',
    'right-3 bottom-3 border-r border-b',
  ];
  return (
    <span aria-hidden="true">
      {corners.map((corner) => (
        <span key={corner} className={`pointer-events-none absolute size-3 border-line-strong ${corner}`} />
      ))}
    </span>
  );
}
