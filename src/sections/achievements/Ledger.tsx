import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/scroll';
import type { Achievement, AchievementCategory } from '@/lib/types';

interface LedgerProps {
  index: string;
  category: AchievementCategory;
  label: string;
  rows: Achievement[];
  image: string;
}

/**
 * One category block of the achievement ledger.
 *
 * Records, not cards: a sticky category label on the left, a hairline-ruled
 * list on the right. Rows reveal once with a 40ms stagger; hovering or
 * focusing a row reveals a thumbnail in the reserved right margin.
 */
export function Ledger({ index, category, label, rows, image }: LedgerProps) {
  const blockRef = useRef<HTMLDivElement>(null);
  const ordered = [...rows].sort((a, b) => b.year - a.year);

  useEffect(() => {
    const root = blockRef.current;
    if (!root) return;

    const items = root.querySelectorAll<HTMLElement>('[data-ledger-row]');
    if (items.length === 0) return;

    // Reduced motion: content is already in place, no transform, no fade.
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(items, {
        y: 28,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.04,
        scrollTrigger: {
          trigger: root,
          start: 'top 85%',
          once: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={blockRef}
      data-category={category}
      className="grid gap-6 py-12 md:grid-cols-[160px_minmax(0,1fr)] md:gap-10 md:py-16 lg:grid-cols-[220px_minmax(0,1fr)]"
    >
      <div className="md:sticky md:top-28 md:self-start">
        <p className="eyebrow">{index}</p>
        <h3 className="mt-3 font-display text-3xl leading-none text-ink">{label}</h3>
        <p className="mt-3 text-xs uppercase tracking-[0.14em] text-muted-foreground">
          {ordered.length > 0 ? `${ordered.length} rekod` : 'Belum dikemas kini'}
        </p>
      </div>

      <ul className="border-t border-line">
        {ordered.length === 0 ? (
          <li className="border-b border-line py-6 text-sm text-muted-foreground">
            Rekod akan dikemas kini oleh pihak sekolah.
          </li>
        ) : (
          ordered.map((row) => (
            <li
              key={row.id}
              data-ledger-row
              tabIndex={0}
              className="group grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 border-b border-line py-6 transition-colors duration-300 ease-brand hover:bg-canvas-warm/30 focus-visible:bg-canvas-warm/40 motion-reduce:transition-none lg:grid-cols-[4.5rem_minmax(0,1fr)_auto_176px] lg:items-center lg:gap-x-8"
            >
              <span className="col-start-1 row-start-1 font-condensed text-[28px] font-semibold leading-none tabular-nums text-gold-ink">
                {row.year}
              </span>

              <div className="col-start-2 row-start-1">
                <p className="font-display text-[20px] leading-snug text-ink">{row.title}</p>
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">{row.detail}</p>
              </div>

              <div className="col-start-2 row-start-2 flex flex-wrap items-center gap-2 lg:col-start-3 lg:row-start-1 lg:justify-end">
                <span className="rounded-full border border-line px-2.5 py-1 font-condensed text-[10px] font-semibold uppercase leading-none tracking-[0.18em] text-on-gold-soft">
                  {row.level}
                </span>
                {!row.approved && (
                  <span className="rounded-full bg-gold-soft px-2.5 py-1 font-condensed text-[10px] font-semibold uppercase leading-none tracking-[0.18em] text-on-gold">
                    Data demo
                  </span>
                )}
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:col-start-4 lg:row-start-1 lg:block"
              >
                <div className="h-[72px] w-44 translate-y-1 overflow-hidden rounded-media opacity-0 transition-[opacity,transform] duration-500 ease-brand group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:transition-none">
                  <img
                    src={image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                </div>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
