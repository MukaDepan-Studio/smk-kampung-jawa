import type { PortalLink } from '@/lib/types';

interface PortalCardProps {
  link: PortalLink;
  /** Zero-based position in the visible list; rendered as 01, 02, … */
  index: number;
}

const ARROW = '↗';

/**
 * One portal tile. The whole card is a single link (or a non-interactive
 * `aria-disabled` block when the admin has not filled the URL yet).
 *
 * The media is 16/10 until the card gets wide enough that 16/10 would eat the
 * section's one-screen budget; from `md` up the crop is capped and object-cover
 * keeps the composition. The card never changes its type sizes to fit.
 */
export function PortalCard({ link, index }: PortalCardProps) {
  const order = String(index + 1).padStart(2, '0');
  const url = link.url.trim();
  const disabled = url === '' || url === '#';
  const external = /^https?:\/\//i.test(url);

  const inner = (
    <>
      {/* Gold rule, drawn left → right on hover/focus. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 ease-brand group-hover:scale-x-100 group-focus-visible:scale-x-100"
      />

      <div className="relative overflow-hidden bg-canvas-warm">
        <img
          src={link.imageKey}
          alt=""
          loading="lazy"
          decoding="async"
          width={1600}
          height={1000}
          style={{ objectPosition: link.imagePosition ?? '50% 50%' }}
          className={[
            'aspect-[16/10] w-full max-h-[220px] object-cover sm:max-h-[200px] md:max-h-[160px]',
            'transition-[transform,filter] duration-500 ease-brand',
            disabled
              ? 'saturate-0 opacity-60'
              : 'saturate-[.92] group-hover:scale-[1.04] group-focus-visible:scale-[1.04]',
          ].join(' ')}
        />

        <span className="absolute left-3 top-3 grid h-6 min-w-7 place-items-center rounded-[2px] bg-surface/95 px-1.5 font-condensed text-[11px] font-semibold tabular-nums tracking-[0.16em] text-ink-soft">
          {order}
        </span>

        {disabled && (
          <span className="absolute right-3 top-3 rounded-[2px] border border-line bg-surface/95 px-2 py-1 font-condensed text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
            Akan dikemas kini
          </span>
        )}
      </div>

      <div className="flex flex-1 items-end justify-between gap-4 px-4 pb-4 pt-2.5">
        <div className="min-w-0">
          <h3
            className={[
              'font-display text-[24px] font-normal leading-[1.15] tracking-[-0.01em]',
              disabled ? 'text-ink-soft' : 'text-ink',
            ].join(' ')}
          >
            {link.title}
          </h3>
          <p className="mt-1 truncate text-[14px] leading-[1.4] text-ink-soft">{link.description}</p>
        </div>

        {!disabled && (
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-full border border-line-strong text-[14px] leading-none text-ink transition-colors duration-[250ms] ease-brand group-hover:border-gold group-hover:bg-gold group-focus-visible:border-gold group-focus-visible:bg-gold group-hover:text-on-gold group-focus-visible:text-on-gold"
          >
            {ARROW}
          </span>
        )}
      </div>
    </>
  );

  if (disabled) {
    return (
      <div
        aria-disabled="true"
        className="relative flex h-full flex-col border border-line bg-surface"
      >
        {inner}
      </div>
    );
  }

  return (
    <a
      href={url}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="group relative flex h-full flex-col border border-line bg-surface transition-[transform,border-color] duration-[250ms] ease-brand hover:-translate-y-0.5 hover:border-line-strong focus-visible:-translate-y-0.5 focus-visible:border-line-strong"
    >
      {inner}
      {external && <span className="sr-only">(buka di tab baharu)</span>}
    </a>
  );
}
