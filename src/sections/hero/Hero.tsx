import { type FocusEvent, type KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { HERO_SLIDES } from '@/data/school';
import { gsap } from '@/lib/scroll';
import { cn } from '@/lib/utils';
import { HeroClock } from './HeroClock';
import { Spider } from './Spider';
import { useReducedMotion } from './useReducedMotion';

const HOLD_SECONDS = 8;
const CROSSFADE_SECONDS = 1.1;
const TOTAL = HERO_SLIDES.length;

type Tween = ReturnType<typeof gsap.to>;

interface DisplayParts {
  before: string;
  match: string;
  after: string;
}

/** Splits the condensed line around the serif emphasis word. */
function splitDisplay(display: string, emphasis?: string): DisplayParts {
  if (!emphasis) return { before: display, match: '', after: '' };
  const at = display.toLowerCase().indexOf(emphasis.toLowerCase());
  if (at < 0) return { before: display, match: '', after: '' };
  return {
    before: display.slice(0, at),
    match: display.slice(at, at + emphasis.length),
    after: display.slice(at + emphasis.length),
  };
}

export function Hero() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [replay, setReplay] = useState(0);

  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const progressRef = useRef<Tween | null>(null);
  const pausedRef = useRef(paused);

  const slide = HERO_SLIDES[active];
  const parts = splitDisplay(slide.display, slide.emphasis);
  const activeHasVideo = Boolean(slide.video);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const goTo = useCallback((next: number) => {
    setActive(((next % TOTAL) + TOTAL) % TOTAL);
  }, []);

  // Crossfade + Ken Burns.
  useEffect(() => {
    const tweens: Tween[] = [];

    slideRefs.current.forEach((element, index) => {
      if (!element) return;
      if (reduced) {
        gsap.set(element, { opacity: index === active ? 1 : 0 });
        return;
      }
      tweens.push(
        gsap.to(element, {
          opacity: index === active ? 1 : 0,
          duration: CROSSFADE_SECONDS,
          ease: 'power2.inOut',
          overwrite: true,
        }),
      );
    });

    const media = mediaRefs.current[active];
    if (media) {
      if (reduced) {
        gsap.set(media, { scale: 1 });
      } else {
        tweens.push(
          gsap.fromTo(
            media,
            { scale: 1.03 },
            { scale: 1, duration: HOLD_SECONDS, ease: 'none', overwrite: true },
          ),
        );
      }
    }

    return () => {
      tweens.forEach((tween) => tween.kill());
    };
  }, [active, reduced]);

  // Per-slide progress bar doubles as the autoplay clock.
  useEffect(() => {
    barRefs.current.forEach((bar) => {
      if (bar) gsap.set(bar, { scaleX: 0 });
    });

    const bar = barRefs.current[active];
    if (!bar) return;

    if (reduced) {
      gsap.set(bar, { scaleX: 1 });
      return;
    }

    const tween = gsap.to(bar, {
      scaleX: 1,
      duration: CROSSFADE_SECONDS + HOLD_SECONDS,
      ease: 'none',
      overwrite: true,
      onComplete: () => setActive((current) => (current + 1) % TOTAL),
    });

    progressRef.current = tween;
    if (pausedRef.current) tween.pause();

    return () => {
      tween.kill();
      progressRef.current = null;
    };
  }, [active, reduced]);

  useEffect(() => {
    const tween = progressRef.current;
    if (!tween) return;
    if (paused) tween.pause();
    else tween.resume();
  }, [paused]);

  // Only the active slide's video plays, and never with sound by default.
  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (index === active && !reduced) {
        video.muted = muted;
        void video.play().catch(() => undefined);
      } else {
        video.pause();
      }
    });
  }, [active, muted, reduced]);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(active + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(active - 1);
    }
  };

  const onBlur = (event: FocusEvent<HTMLElement>) => {
    if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
      setPaused(false);
    }
  };

  return (
    <>
      <section
        id="hero"
        tabIndex={0}
        aria-roledescription="karusel"
        aria-label="Sorotan SMK Kampung Jawa"
        onKeyDown={onKeyDown}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={onBlur}
        className="group relative w-full focus-visible:outline-none"
      >
        <div className="relative h-[clamp(620px,78svh,900px)] w-full overflow-hidden bg-brand-deep">
          {HERO_SLIDES.map((item, index) => (
            <div
              key={item.id}
              ref={(element) => {
                slideRefs.current[index] = element;
              }}
              aria-hidden={index !== active}
              className="absolute inset-0"
              style={{ opacity: index === 0 ? 1 : 0 }}
            >
              <div
                ref={(element) => {
                  mediaRefs.current[index] = element;
                }}
                className="absolute inset-0 will-change-transform"
              >
                {item.video ? (
                  <video
                    ref={(element) => {
                      videoRefs.current[index] = element;
                    }}
                    src={item.video}
                    poster={item.media}
                    muted
                    loop
                    playsInline
                    preload="none"
                    className="size-full object-cover"
                  />
                ) : (
                  <img
                    src={item.media}
                    alt=""
                    width={1600}
                    height={900}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    fetchPriority={index === 0 ? 'high' : 'low'}
                    decoding="async"
                    className="size-full object-cover"
                  />
                )}
              </div>
            </div>
          ))}

          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 bg-brand-deep/25" />
            <div className="absolute inset-0 bg-linear-to-t from-brand-deep via-brand-deep/55 to-brand-deep/0" />
            <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-brand-deep/75 to-transparent" />
          </div>

          {/* Keyboard focus frame for the carousel container. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 border-2 border-gold opacity-0 transition-opacity duration-200 group-focus-visible:opacity-100"
          />

          <div className="absolute inset-x-0 top-0 z-20">
            <div className="page-container flex justify-end pt-24 sm:pt-28">
              <HeroClock onReplay={() => setReplay((value) => value + 1)} />
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-20">
            <div className="page-container pb-4 sm:pb-7">
              <div aria-live="polite" aria-atomic="true" className="max-w-[min(58rem,100%)]">
                <p className="flex items-center gap-3 font-condensed text-[11px] font-semibold uppercase leading-none tracking-[0.18em] text-gold">
                  <span aria-hidden="true" className="h-px w-7 bg-gold" />
                  <span className="tabular-nums">
                    {slide.index} — {String(TOTAL).padStart(2, '0')}
                  </span>
                </p>

                <h1 className="display-condensed mt-3 text-[clamp(44px,11vw,132px)] text-gold-soft">
                  {parts.match ? (
                    <>
                      <span className="whitespace-nowrap">
                        {parts.before}
                        <em
                          className="font-display font-light normal-case italic tracking-[-0.01em] text-gold"
                          style={{ fontSize: '0.46em' }}
                        >
                          {parts.match.toLowerCase()}
                        </em>
                      </span>
                      {parts.after}
                    </>
                  ) : (
                    slide.display
                  )}
                </h1>

                <p className="mt-4 max-w-[46ch] text-balance text-[15px] leading-[1.6] text-gold-soft/80 sm:text-base">
                  {slide.support}
                </p>
              </div>

              <div className="mt-5 flex items-end justify-between gap-4 border-t border-gold-soft/20 pt-3 sm:mt-8">
                <div className="flex items-center gap-0.5 sm:gap-1.5">
                  {HERO_SLIDES.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goTo(index)}
                      aria-label={`Slaid ${item.index}: ${item.display}`}
                      aria-current={index === active ? 'true' : undefined}
                      className="group flex min-h-11 w-11 flex-col items-center justify-end gap-2 pb-0.5 sm:w-14"
                    >
                      <span
                        className={cn(
                          'font-condensed text-[12px] font-semibold leading-none tabular-nums tracking-[0.16em] transition-colors duration-300',
                          index === active
                            ? 'text-gold'
                            : 'text-gold-soft/45 group-hover:text-gold-soft/85',
                        )}
                      >
                        {item.index}
                      </span>
                      <span className="relative h-[2px] w-full overflow-hidden bg-gold-soft/20">
                        <span
                          ref={(element) => {
                            barRefs.current[index] = element;
                          }}
                          className="block h-full w-full origin-left scale-x-0 bg-gold"
                        />
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 sm:gap-4">
                  {activeHasVideo ? (
                    <button
                      type="button"
                      onClick={() => setMuted((value) => !value)}
                      aria-pressed={!muted}
                      aria-label={muted ? 'Bunyikan video' : 'Senyapkan video'}
                      className="grid size-11 place-items-center rounded-full border border-gold-soft/25 text-gold-soft/80 transition-colors duration-300 hover:border-gold hover:text-gold"
                    >
                      {muted ? (
                        <VolumeX size={16} aria-hidden="true" />
                      ) : (
                        <Volume2 size={16} aria-hidden="true" />
                      )}
                    </button>
                  ) : null}

                  <span
                    aria-hidden="true"
                    className="hidden items-center gap-2 font-condensed text-[11px] font-semibold uppercase leading-none tracking-[0.18em] text-gold-soft/55 sm:flex"
                  >
                    Tatal
                    <svg width="10" height="14" viewBox="0 0 10 14" fill="none">
                      <path
                        d="M5 0v12M1 8l4 4 4-4"
                        stroke="currentColor"
                        strokeWidth="1"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Spider replay={replay} />
    </>
  );
}
