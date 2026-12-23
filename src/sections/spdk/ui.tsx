import type { ReactNode } from 'react';
import type { SpdkStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

type ChipTone = 'line' | 'gold' | 'brand' | 'quiet';

const CHIP_TONES: Record<ChipTone, string> = {
  line: 'border-line text-ink-soft',
  gold: 'border-gold bg-gold-soft text-brand-deep',
  brand: 'border-brand/30 bg-brand-soft text-ink',
  quiet: 'border-transparent bg-canvas-warm text-ink-soft',
};

export function Chip({
  children,
  tone = 'line',
  className,
}: {
  children: ReactNode;
  tone?: ChipTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] leading-tight',
        CHIP_TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function DemoBadge({ label = 'Demo' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-gold bg-gold-soft px-3 py-1 font-condensed text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-deep">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-deep" />
      {label}
    </span>
  );
}

const STATUS_LABELS: Record<SpdkStatus, string> = {
  pending: 'Menunggu',
  assigned: 'Ditetapkan',
  waitlist: 'Senarai menunggu',
  rejected: 'Tidak diterima',
};

const STATUS_STYLES: Record<SpdkStatus, string> = {
  pending: 'border-line bg-transparent text-ink-soft',
  assigned: 'border-brand bg-brand text-gold-soft',
  waitlist: 'border-gold bg-gold-soft text-brand-deep',
  rejected: 'border-line bg-transparent text-ink-soft',
};

const STATUS_DOTS: Record<SpdkStatus, string> = {
  pending: 'bg-muted',
  assigned: 'bg-gold',
  waitlist: 'bg-brand-deep',
  rejected: 'bg-line-strong',
};

export function StatusPill({ status }: { status: SpdkStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-condensed text-[10px] font-semibold uppercase tracking-[0.14em]',
        STATUS_STYLES[status],
      )}
    >
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', STATUS_DOTS[status])} />
      {STATUS_LABELS[status]}
    </span>
  );
}

export function statusLabel(status: SpdkStatus): string {
  return STATUS_LABELS[status];
}

export function QuotaBar({
  taken,
  quota,
  label = 'Kuota',
}: {
  taken: number;
  quota: number;
  label?: string;
}) {
  const safeQuota = quota <= 0 ? 1 : quota;
  const ratio = Math.min(1, Math.max(0, taken / safeQuota));
  const tight = ratio >= 0.85;

  return (
    <div className="grid gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="eyebrow text-ink-soft">{label}</span>
        <span className="font-mono text-[12px] tabular-nums text-ink">
          {taken}/{quota}
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={quota}
        aria-valuenow={Math.min(taken, quota)}
        aria-label={`Kuota terisi ${taken} daripada ${quota}`}
        className="h-1.5 overflow-hidden rounded-full bg-line"
      >
        <div
          className={cn(
            'h-full origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]',
            tight ? 'bg-gold' : 'bg-brand',
          )}
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
    </div>
  );
}

export function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="eyebrow text-ink-soft">
      {children}
    </label>
  );
}
