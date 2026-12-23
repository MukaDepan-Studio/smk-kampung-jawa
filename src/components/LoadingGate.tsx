import { useEffect, useRef, useState } from 'react';
import { HERO_SLIDES } from '@/data/school';
import { prefersReducedMotion } from '@/lib/scroll';
import { cn } from '@/lib/utils';

const SESSION_KEY = 'smkkj:loaded';
const MIN_VISIBLE_MS = 900;
const HARD_TIMEOUT_MS = 6000;
const EXIT_MS = 900;

const WEIGHTS = { fonts: 0.3, poster: 0.4, images: 0.2, mount: 0.1 } as const;
type SignalKey = keyof typeof WEIGHTS;
type Phase = 'loading' | 'exiting' | 'hidden';

const CRITICAL_IMAGES = Array.from(
  new Set([...HERO_SLIDES.map((slide) => slide.media), '/brand/logo-mark-256.png']),
);

function weighted(signals: Record<SignalKey, number>): number {
  return (Object.keys(WEIGHTS) as SignalKey[]).reduce(
    (sum, key) => sum + WEIGHTS[key] * signals[key],
    0,
  );
}

/** Resolves when the browser has decoded the bitmap, not just fetched it. */
function decodeImage(src: string): Promise<void> {
  return new Promise<void>((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      image.decode().then(done).catch(done);
    };
    image.onerror = done;
    image.src = src;

    if (image.complete && image.naturalWidth > 0) {
      image.decode().then(done).catch(done);
    }
  });
}

function readSession(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function writeSession() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Private modes can refuse storage; the gate still works, it just replays.
  }
}

/**
 * Real preload gate, once per session.
 * Weighted progress: fonts 30%, hero poster 40%, critical images 20%, mount 10%.
 * Minimum 900ms, hard timeout 6s, then a two-panel curtain wipe.
 */
export function LoadingGate() {
  const [phase, setPhase] = useState<Phase>(() => {
    if (typeof window === 'undefined') return 'hidden';
    if (prefersReducedMotion()) return 'hidden';
    return readSession() ? 'hidden' : 'loading';
  });
  const [revealed, setRevealed] = useState(false);

  const countRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const signalsRef = useRef<Record<SignalKey, number>>({
    fonts: 0,
    poster: 0,
    images: 0,
    mount: 0,
  });
  const forcedRef = useRef(false);

  useEffect(() => {
    if (phase !== 'loading') return;

    let alive = true;
    const startedAt = performance.now();
    const signals = signalsRef.current;
    let frame = 0;
    let finished = false;

    const bump = (key: SignalKey, value: number) => {
      if (!alive) return;
      signals[key] = value;
    };

    const poster = HERO_SLIDES[0]?.media ?? '';
    const rest = CRITICAL_IMAGES.filter((src) => src !== poster);

    frame = requestAnimationFrame(() => bump('mount', 1));

    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(() => bump('fonts', 1)).catch(() => bump('fonts', 1));
    } else {
      bump('fonts', 1);
    }

    decodeImage(poster).then(() => bump('poster', 1));

    if (rest.length === 0) {
      bump('images', 1);
    } else {
      let decoded = 0;
      rest.forEach((src) => {
        decodeImage(src).then(() => {
          decoded += 1;
          bump('images', decoded / rest.length);
        });
      });
    }

    const hardTimeout = window.setTimeout(() => {
      forcedRef.current = true;
    }, HARD_TIMEOUT_MS);

    const shown = { value: 0 };

    const loop = (now: number) => {
      const target = forcedRef.current ? 1 : weighted(signals);
      shown.value += (target - shown.value) * 0.16;
      if (target - shown.value < 0.004) shown.value = target;

      const percent = Math.min(100, Math.round(shown.value * 100));
      if (countRef.current) {
        countRef.current.textContent = percent < 10 ? `0${percent}` : String(percent);
      }
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${shown.value.toFixed(4)})`;
      }

      if (!finished && shown.value >= 0.999 && now - startedAt >= MIN_VISIBLE_MS) {
        finished = true;
        writeSession();
        setPhase('exiting');
        return;
      }

      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(hardTimeout);
    };
  }, [phase]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setRevealed(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (phase !== 'exiting') return;
    const timer = window.setTimeout(() => setPhase('hidden'), EXIT_MS + 200);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === 'hidden') return null;

  const exiting = phase === 'exiting';

  return (
    <div aria-hidden="true" className="fixed inset-0 z-[100]">
      <div className="absolute inset-0 overflow-hidden">
        <div
          className={cn(
            'absolute inset-x-0 top-0 h-1/2 bg-canvas transition-transform duration-[900ms] ease-[cubic-bezier(.77,0,.175,1)] delay-150',
            exiting ? '-translate-y-full' : 'translate-y-0',
          )}
        />
        <div
          className={cn(
            'absolute inset-x-0 bottom-0 h-1/2 bg-canvas transition-transform duration-[900ms] ease-[cubic-bezier(.77,0,.175,1)] delay-150',
            exiting ? 'translate-y-full' : 'translate-y-0',
          )}
        />
      </div>

      <div
        className={cn(
          'absolute inset-0 flex flex-col items-center justify-center px-6 transition-opacity duration-300',
          exiting ? 'opacity-0' : 'opacity-100',
        )}
      >
        <div
          className={cn(
            'transition duration-[600ms] ease-[cubic-bezier(.19,1,.22,1)]',
            revealed ? 'scale-100 opacity-100' : 'scale-[0.92] opacity-0',
          )}
        >
          <img
            src="/brand/logo-mark-256.png"
            alt=""
            width={112}
            height={112}
            className="size-24 sm:size-28"
          />
        </div>

        <p className="eyebrow mt-6 text-center text-ink/50">SMK Kampung Jawa · Klang</p>

        <div className="mt-10 flex w-[min(320px,72vw)] flex-col items-center">
          <p className="flex items-baseline gap-1 font-condensed text-[clamp(40px,8vw,64px)] font-bold leading-none tracking-[-0.02em] text-ink">
            <span
              ref={(element) => {
                countRef.current = element;
                if (element && !element.textContent) element.textContent = '00';
              }}
              className="inline-block min-w-[2ch] tabular-nums"
            />
            <span className="text-[0.4em] font-semibold text-muted">%</span>
          </p>

          <div className="mt-4 h-px w-full overflow-hidden bg-line">
            <span
              ref={fillRef}
              className="block h-full w-full origin-left bg-gold"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          <p className="eyebrow mt-4">Memuatkan · Ilmu Tonggak Jaya</p>
        </div>
      </div>
    </div>
  );
}
