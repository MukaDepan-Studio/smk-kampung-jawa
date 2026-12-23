import { cn } from '@/lib/utils';
import { formatUpdatedAt, UPDATED_AT } from './dashboardData';

export function StaleBanner({ year }: { year: string }) {
  return (
    <div
      role="status"
      className="flex flex-wrap items-start gap-x-5 gap-y-2 border-l-2 border-gold bg-canvas-warm px-4 py-3.5"
    >
      <p className="font-condensed text-[11px] font-semibold uppercase tracking-[0.18em] text-ink">
        Data mungkin lapuk
      </p>
      <p className="max-w-2xl text-[13px] leading-relaxed text-ink-soft">
        Paparan tahun {year}. Angka terakhir dikemas kini {formatUpdatedAt(UPDATED_AT)} dan belum
        disahkan oleh pihak sekolah — sahkan sebelum digunakan untuk keputusan rasmi.
      </p>
    </div>
  );
}

export function DashboardError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-media border border-line bg-surface px-6 py-14 text-center"
    >
      <p className="eyebrow text-ink">Ralat data</p>
      <p className="mt-3 font-display text-2xl leading-tight text-ink">
        Data tidak dapat dimuatkan.
      </p>
      <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-muted">
        Sambungan ke data demo terputus. Tiada data murid dihantar keluar — cuba muat semula untuk
        memulihkan paparan.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 rounded-full bg-gold px-5 py-2.5 font-condensed text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-deep transition-colors duration-300 hover:bg-gold-soft"
      >
        Cuba lagi
      </button>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="mt-10 space-y-10 md:mt-12 md:space-y-14" aria-busy="true">
      <p className="sr-only" role="status">
        Memuatkan data dashboard…
      </p>

      <div className="grid grid-cols-1 gap-y-7 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-0">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className={cn('border-t border-line pt-4', 'lg:border-l lg:pl-6 lg:first:border-l-0 lg:first:pl-0')}
          >
            <div className="h-2.5 w-24 animate-pulse rounded-full bg-canvas-warm" />
            <div className="mt-5 h-11 w-32 animate-pulse rounded bg-canvas-warm" />
            <div className="mt-4 h-2.5 w-40 animate-pulse rounded-full bg-canvas-warm" />
            <div className="mt-3 h-2.5 w-48 animate-pulse rounded-full bg-canvas-warm" />
          </div>
        ))}
      </div>

      <div className="rounded-media border border-line bg-surface p-6">
        <div className="h-3 w-20 animate-pulse rounded-full bg-canvas-warm" />
        <div className="mt-3 h-6 w-40 animate-pulse rounded bg-canvas-warm" />
        <div className="mt-8 h-56 animate-pulse rounded bg-canvas-warm/70" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div key={index} className="rounded-media border border-line bg-surface p-6">
            <div className="h-3 w-16 animate-pulse rounded-full bg-canvas-warm" />
            <div className="mt-4 h-40 animate-pulse rounded bg-canvas-warm/70" />
            <div className="mt-5 space-y-3">
              {[0, 1, 2].map((row) => (
                <div key={row} className="h-2.5 w-full animate-pulse rounded-full bg-canvas-warm" />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-media border border-line bg-surface p-6">
        <div className="h-3 w-20 animate-pulse rounded-full bg-canvas-warm" />
        <div className="mt-3 h-6 w-52 animate-pulse rounded bg-canvas-warm" />
        <div className="mt-8 h-48 animate-pulse rounded bg-canvas-warm/70" />
      </div>
    </div>
  );
}

export type PreviewState = 'ready' | 'stale' | 'error';

const PREVIEW_OPTIONS: Array<{ id: PreviewState; label: string }> = [
  { id: 'ready', label: 'Biasa' },
  { id: 'stale', label: 'Lapuk' },
  { id: 'error', label: 'Ralat' },
];

interface DemoStateControlProps {
  value: PreviewState;
  onChange: (value: PreviewState) => void;
}

export function DemoStateControl({ value, onChange }: DemoStateControlProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line pt-5">
      <p className="eyebrow">Pratonton keadaan</p>
      <div role="group" aria-label="Pratonton keadaan data" className="flex flex-wrap gap-1.5">
        {PREVIEW_OPTIONS.map((option) => {
          const active = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.id)}
              className={cn(
                'rounded-full border px-3 py-1 font-condensed text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300',
                active
                  ? 'border-gold text-ink'
                  : 'border-line text-muted hover:border-line-strong hover:text-ink',
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-muted">
        Keadaan kosong: pilih tahun 2022 pada pemilih tahun di atas.
      </p>
    </div>
  );
}
