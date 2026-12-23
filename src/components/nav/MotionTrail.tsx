import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

interface MotionTrailProps {
  /** The positioned container the indicator travels inside. */
  containerRef: RefObject<HTMLElement | null>;
  /** The active link element, or null when no item matches the route. */
  activeEl: HTMLElement | null;
}

interface TrailRect {
  left: number;
  width: number;
}

/**
 * The moving pill behind the active nav link. Measures the active element
 * against the nav container, then animates transform + width so the trail
 * survives resizes, font loads and route changes.
 */
export function MotionTrail({ containerRef, activeEl }: MotionTrailProps) {
  const [rect, setRect] = useState<TrailRect | null>(null);
  const frame = useRef(0);

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container || !activeEl) {
      setRect(null);
      return;
    }
    const containerRect = container.getBoundingClientRect();
    const linkRect = activeEl.getBoundingClientRect();
    const next: TrailRect = {
      left: linkRect.left - containerRect.left,
      width: linkRect.width,
    };
    setRect((prev) =>
      prev && Math.abs(prev.left - next.left) < 0.5 && Math.abs(prev.width - next.width) < 0.5 ? prev : next,
    );
  }, [activeEl, containerRef]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const schedule = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(measure);
    };

    window.addEventListener('resize', schedule);
    const observer = new ResizeObserver(schedule);
    if (containerRef.current) observer.observe(containerRef.current);
    if (activeEl) observer.observe(activeEl);

    let cancelled = false;
    document.fonts?.ready
      .then(() => {
        if (!cancelled) measure();
      })
      .catch(() => {
        /* font loading is best-effort */
      });

    return () => {
      cancelled = true;
      window.removeEventListener('resize', schedule);
      observer.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [activeEl, containerRef, measure]);

  return (
    <span
      aria-hidden="true"
      className="belt-trail"
      style={{
        transform: `translateX(${rect ? rect.left : 0}px)`,
        width: rect ? `${rect.width}px` : '0px',
        opacity: rect ? 1 : 0,
      }}
    />
  );
}
