import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/* Shared admin primitives. Tokens only: no raw colour values anywhere. */

export const btnGold =
  'inline-flex h-9 items-center justify-center gap-2 rounded-full bg-gold px-4 text-sm font-medium text-on-gold transition-transform duration-200 ease-brand hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-45 motion-reduce:transform-none';

export const btnOutline =
  'inline-flex h-9 items-center justify-center gap-2 rounded-full border border-line-strong px-4 text-sm text-ink transition-colors hover:border-ink disabled:pointer-events-none disabled:opacity-45';

export const btnQuiet =
  'inline-flex h-8 items-center justify-center gap-1.5 rounded-full px-3 text-sm text-ink-soft transition-colors hover:bg-canvas-warm hover:text-ink';

export const inputClass =
  'h-9 w-full min-w-0 rounded-input border border-line bg-canvas px-2.5 text-sm text-ink outline-none transition-colors focus:border-ink aria-[invalid=true]:border-red';

export const thClass =
  'border-b border-line bg-surface px-3 py-2.5 text-left font-condensed text-[11px] font-semibold uppercase tracking-[0.14em] text-muted';

export const tdClass = 'border-b border-line px-3 py-2 align-middle text-ink';

export function AdminHeader({
  eyebrow,
  title,
  intro,
  actions,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-line pb-6">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display-serif mt-3 text-3xl md:text-[2.5rem]">{title}</h1>
        {intro && <p className="mt-3 max-w-2xl text-sm text-ink-soft">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  bodyClassName,
  className,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  bodyClassName?: string;
  className?: string;
}) {
  return (
    <section className={cn('min-w-0 rounded-media border border-line bg-surface', className)}>
      {(title || action) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            {title && (
              <h2 className="font-display text-lg leading-tight text-ink">{title}</h2>
            )}
            {description && <p className="mt-1 text-xs text-muted">{description}</p>}
          </div>
          {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
        </header>
      )}
      <div className={cn('min-w-0', bodyClassName ?? 'px-5 py-5')}>{children}</div>
    </section>
  );
}

export function DataTable({
  children,
  minWidth = 'min-w-[720px]',
  fixed,
}: {
  children: ReactNode;
  minWidth?: string;
  fixed?: boolean;
}) {
  return (
    <div className="w-full overflow-x-auto [contain:paint]">
      <table
        className={cn(
          'w-full border-collapse text-left text-sm',
          fixed && 'table-fixed',
          minWidth,
        )}
      >
        {children}
      </table>
    </div>
  );
}

export function DemoBadge({ label = 'Demo' }: { label?: string }) {
  return (
    <span className="rounded-full border border-line-strong bg-canvas-warm px-2 py-0.5 font-condensed text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
      {label}
    </span>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
  disabledHint,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
  disabledHint?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      title={disabled ? disabledHint : undefined}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-200 motion-reduce:transition-none',
        checked ? 'border-brand bg-brand' : 'border-line-strong bg-canvas-warm',
        disabled && 'cursor-not-allowed opacity-40',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'block size-3.5 rounded-full transition-transform duration-200 motion-reduce:transition-none',
          checked
            ? 'translate-x-[19px] bg-primary-foreground'
            : 'translate-x-[3px] bg-ink-soft',
        )}
      />
    </button>
  );
}

export function Toast({
  message,
  onDone,
}: {
  message: string | null;
  onDone: () => void;
}) {
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => done.current(), 3200);
    return () => window.clearTimeout(timer);
  }, [message]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-5 z-50 mx-auto flex max-w-sm items-center gap-3 rounded-media border border-line-strong bg-ink px-4 py-3 text-sm text-canvas shadow-paper"
    >
      <span className="size-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
      {message}
    </div>
  );
}

export function Notice({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'warn';
  title?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'rounded-media border px-4 py-3 text-sm',
        tone === 'warn'
          ? 'border-gold bg-gold-soft/60 text-on-gold'
          : 'border-line bg-canvas-warm/60 text-ink-soft',
      )}
    >
      {title && <p className="font-medium text-ink">{title}</p>}
      <div className={cn(title && 'mt-1', 'text-[13px] leading-relaxed')}>{children}</div>
    </div>
  );
}
