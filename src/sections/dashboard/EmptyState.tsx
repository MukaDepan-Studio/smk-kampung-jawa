import { cn } from '@/lib/utils';

interface EmptyStateProps {
  title?: string;
  hint: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  title = 'Tiada data untuk tahun ini.',
  hint,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'grid place-items-center rounded-media border border-dashed border-line px-5 py-12 text-center',
        className,
      )}
    >
      <div className="max-w-sm">
        <p className="font-display text-xl leading-tight text-ink">{title}</p>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">{hint}</p>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="mt-5 rounded-full border border-line px-4 py-2 font-condensed text-[11px] font-semibold uppercase tracking-[0.14em] text-ink transition-colors duration-300 hover:border-gold"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
