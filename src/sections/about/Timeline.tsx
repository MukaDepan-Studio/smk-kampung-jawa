import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TIMELINE } from '@/data/achievements';
import { gsap } from '@/lib/scroll';

/**
 * Desktop: a pinned horizontal run driven by ScrollTrigger (pin ≈ 1.5 viewports).
 * Mobile and reduced motion: a vertical stack on a left rule, no pin.
 *
 * ScrollTrigger wraps the pinned node in a `pin-spacer` that React does not know
 * about, so the pin must be reverted *before* React swaps the two subtrees —
 * otherwise React calls removeChild on a node whose parent is now the spacer.
 */
export function Timeline() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const ctxRef = useRef<gsap.Context | null>(null);
  const revertedRef = useRef(true);

  const revertPin = useCallback(() => {
    if (revertedRef.current) return;
    revertedRef.current = true;
    ctxRef.current?.revert();
    ctxRef.current = null;
  }, []);

  const horizontal = useHorizontalRun(revertPin);

  useLayoutEffect(() => {
    if (!horizontal) return;
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track) return;

    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, track.scrollWidth - wrap.clientWidth);
      if (distance() < 32) return;

      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 88px',
          end: () => `+=${Math.round(window.innerHeight * 1.5)}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const bar = barRef.current;
            if (bar) gsap.set(bar, { scaleX: self.progress });
          },
        },
      });
    }, wrap);

    ctxRef.current = ctx;
    revertedRef.current = false;

    return revertPin;
  }, [horizontal, revertPin]);

  if (!horizontal) {
    return (
      <ol className="relative ml-1 border-l border-line pl-6">
        {TIMELINE.map((event) => (
          <li key={event.id} className="relative pb-10 last:pb-0">
            <span
              aria-hidden="true"
              className="absolute left-[-1.5rem] top-[0.55rem] size-2 -translate-x-1/2 rounded-full bg-gold"
            />
            <p className="font-condensed text-[clamp(48px,7vw,96px)] font-bold leading-[0.9] tracking-[-0.045em] tabular-nums text-ink">
              {event.year}
            </p>
            <h3 className="display-serif mt-2 text-[22px] leading-tight text-ink">{event.title}</h3>
            <p className="mt-2 max-w-[44ch] text-[15px] leading-relaxed text-ink-soft">
              {event.detail}
            </p>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div
      ref={wrapRef}
      className="relative flex min-h-[calc(100svh-96px)] flex-col justify-center bg-canvas"
    >
      <div className="overflow-hidden">
        <div ref={trackRef} className="relative flex w-max gap-14 pb-2">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-line" />

          {TIMELINE.map((event) => (
            <article key={event.id} className="relative w-[clamp(220px,26vw,320px)] shrink-0 pt-7">
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 size-2 -translate-y-1/2 rounded-full bg-gold"
              />
              <p className="font-condensed text-[clamp(48px,7vw,96px)] font-bold leading-[0.9] tracking-[-0.045em] tabular-nums text-ink">
                {event.year}
              </p>
              <h3 className="display-serif mt-3 text-[22px] leading-tight text-ink">
                {event.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{event.detail}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="relative mt-10 h-px w-full overflow-hidden bg-line">
        <span
          ref={barRef}
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-gold"
        />
      </div>
    </div>
  );
}

/**
 * Horizontal run only on wide viewports and only when motion is allowed.
 * `beforeLeave` runs synchronously in the media-query handler, i.e. before React
 * re-renders, so the pin is gone by the time the pinned subtree unmounts.
 */
function useHorizontalRun(beforeLeave: () => void) {
  const [horizontal, setHorizontal] = useState(false);
  const current = useRef(false);

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 768px)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      const next = wide.matches && !calm.matches;
      if (next === current.current) return;
      if (!next) beforeLeave();
      current.current = next;
      setHorizontal(next);
    };

    sync();
    wide.addEventListener('change', sync);
    calm.addEventListener('change', sync);

    return () => {
      wide.removeEventListener('change', sync);
      calm.removeEventListener('change', sync);
    };
  }, [beforeLeave]);

  return horizontal;
}
