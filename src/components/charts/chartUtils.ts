import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/scroll';

export type ChartTone = 1 | 2 | 3 | 4 | 5;
export type ChartColour = ChartTone | 'neutral';

/** Every chart colour is a design token — never a raw hex. */
export function toneVar(tone: ChartColour): string {
  return tone === 'neutral' ? 'var(--muted)' : `var(--chart-${tone})`;
}

const countFormatter = new Intl.NumberFormat('en-US');

export function formatNumber(value: number): string {
  return countFormatter.format(value);
}

export function formatPercent(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}

export function share(value: number, total: number): number {
  return total > 0 ? (value / total) * 100 : 0;
}

export function sumValues(rows: ReadonlyArray<{ value: number }>): number {
  return rows.reduce((sum, row) => sum + row.value, 0);
}

/**
 * Measures the chart's container so the SVG gets a 1:1 viewBox width.
 * Text therefore renders at its declared size at every breakpoint, and the
 * chart never has a fixed pixel width of its own.
 */
export function useChartWidth(fallback = 640) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(fallback);

  useLayoutEffect(() => {
    const container = ref.current;
    if (!container) return;

    const update = () => {
      const next = Math.round(container.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  return { ref, width };
}

export interface TableSpec {
  caption: string;
  columns: string[];
  rows: ReadonlyArray<ReadonlyArray<string | number>>;
}

function escapeCell(value: string | number): string {
  const text = String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Client-side CSV from the same rows as the sr-only table. No network. */
export function downloadCsv(
  filename: string,
  columns: string[],
  rows: ReadonlyArray<ReadonlyArray<string | number>>,
): void {
  const lines = [columns, ...rows].map((row) => row.map(escapeCell).join(','));
  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * One 1.2 s draw-on per chart, run once when the chart mounts.
 *
 * Charts mount after the page skeleton, so the entrance is visible without
 * relying on scroll position (full-page screenshots must not catch a chart
 * mid-draw far below the fold). Reduced motion skips the whole effect, which
 * leaves the static SVG untouched.
 */
export function useChartDrawIn(
  rootRef: RefObject<SVGSVGElement | null>,
  animationKey: string,
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const paths = Array.from(root.querySelectorAll<SVGPathElement>('[data-draw]'));
    const barsV = Array.from(root.querySelectorAll<SVGRectElement>('[data-bar="v"]'));
    const barsH = Array.from(root.querySelectorAll<SVGRectElement>('[data-bar="h"]'));
    const arcs = Array.from(root.querySelectorAll<SVGCircleElement>('[data-arc]'));

    if (!paths.length && !barsV.length && !barsH.length && !arcs.length) return;

    const arcFinals = new Map<SVGCircleElement, string>();
    arcs.forEach((arc) => {
      const final = arc.getAttribute('stroke-dasharray');
      if (final) arcFinals.set(arc, final);
    });

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: 'power2.inOut', duration: 1.2 } });

      paths.forEach((path, index) => {
        let length = 0;
        try {
          length = path.getTotalLength();
        } catch {
          length = 0;
        }
        if (!Number.isFinite(length) || length <= 0) return;

        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        timeline.to(
          path,
          {
            strokeDashoffset: 0,
            duration: 1.2,
            onComplete: () => gsap.set(path, { clearProps: 'strokeDasharray,strokeDashoffset' }),
          },
          index * 0.06,
        );
      });

      if (barsV.length > 0) {
        gsap.set(barsV, { transformOrigin: '50% 100%' });
        timeline.from(
          barsV,
          { scaleY: 0, duration: 0.9, ease: 'power3.out', stagger: 0.03 },
          0,
        );
      }

      if (barsH.length > 0) {
        gsap.set(barsH, { transformOrigin: '0% 50%' });
        timeline.from(
          barsH,
          { scaleX: 0, duration: 0.9, ease: 'power3.out', stagger: 0.03 },
          0,
        );
      }

      arcs.forEach((arc, index) => {
        const final = arcFinals.get(arc);
        if (!final) return;

        const [lengthPart, restPart] = final.split(' ');
        const length = Number(lengthPart);
        const rest = Number(restPart);
        if (!Number.isFinite(length) || !Number.isFinite(rest)) return;

        const total = length + rest;
        const state = { value: 0 };
        arc.setAttribute('stroke-dasharray', `0 ${total}`);

        timeline.to(
          state,
          {
            value: length,
            duration: 1.2,
            ease: 'power2.inOut',
            onUpdate: () =>
              arc.setAttribute('stroke-dasharray', `${state.value} ${total - state.value}`),
            onComplete: () => arc.setAttribute('stroke-dasharray', final),
          },
          index * 0.08,
        );
      });
    }, root);

    return () => {
      arcFinals.forEach((final, arc) => arc.setAttribute('stroke-dasharray', final));
      ctx.revert();
    };
  }, [rootRef, animationKey]);
}
