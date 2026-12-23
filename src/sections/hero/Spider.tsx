import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/scroll';
import { handAngles } from './time';
import { useReducedMotion } from './useReducedMotion';

/** Above the viewport, fully hidden. */
const REST_Y = -110;
/** Hangs at ~40% of a 900px viewport. */
const HANG_Y = 360;

/** Eight legs, four a side, each a two-joint polyline. */
const LEG_PATHS = [
  '60,13 33,3 19,17',
  '60,19 29,17 13,35',
  '60,25 30,33 17,51',
  '60,31 34,45 25,65',
  '60,13 87,3 101,17',
  '60,19 91,17 107,35',
  '60,25 90,33 103,51',
  '60,31 86,45 95,65',
];

const TICKS = [0, 90, 180, 270];

function paintSpider(group: SVGGElement, thread: SVGLineElement, y: number) {
  gsap.set(group, { y });
  thread.setAttribute('y2', String(Math.max(y + 5, 0)));
}

interface SpiderProps {
  /** Increment to replay the drop. */
  replay: number;
}

/**
 * The easter egg: a silk thread from above the viewport, a spider whose
 * abdomen is a working clock, scrubbed to the hero's exit. Reduced motion
 * renders nothing.
 */
export function Spider({ replay }: SpiderProps) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const threadRef = useRef<SVGLineElement>(null);
  const legsRef = useRef<(SVGGElement | null)[]>([]);
  const hourRef = useRef<SVGLineElement>(null);
  const minuteRef = useRef<SVGLineElement>(null);
  const secondRef = useRef<SVGLineElement>(null);

  // Working analog clock in the abdomen.
  useEffect(() => {
    if (reduced) return;

    const paint = () => {
      const angles = handAngles(new Date());
      hourRef.current?.setAttribute('transform', `rotate(${angles.hour} 60 44)`);
      minuteRef.current?.setAttribute('transform', `rotate(${angles.minute} 60 44)`);
      secondRef.current?.setAttribute('transform', `rotate(${angles.second} 60 44)`);
    };

    paint();
    const timer = window.setInterval(paint, 1000);
    return () => window.clearInterval(timer);
  }, [reduced]);

  // Scroll-scrubbed descent + crawl cycle.
  useEffect(() => {
    if (reduced) return;
    const group = groupRef.current;
    const thread = threadRef.current;
    if (!group || !thread) return;

    const context = gsap.context(() => {
      const hero = document.getElementById('hero');
      if (hero) {
        const proxy = { y: REST_Y };
        gsap
          .timeline({
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
            onUpdate: () => paintSpider(group, thread, proxy.y),
          })
          .to(proxy, { y: HANG_Y, duration: 0.55, ease: 'none' }, 0)
          .to(proxy, { y: HANG_Y, duration: 0.17, ease: 'none' }, 0.55)
          .to(proxy, { y: REST_Y, duration: 0.28, ease: 'none' }, 0.72);
      }

      legsRef.current.forEach((leg, index) => {
        if (!leg) return;
        gsap.to(leg, {
          rotation: index % 2 === 0 ? 3 : -3,
          svgOrigin: '60 22',
          duration: 0.13,
          ease: 'none',
          repeat: -1,
          yoyo: true,
          delay: (index % 4) * 0.05,
        });
      });
    }, rootRef);

    paintSpider(group, thread, REST_Y);
    return () => context.revert();
  }, [reduced]);

  // Clock click → one replay of the drop.
  useEffect(() => {
    if (reduced || replay === 0) return;
    const group = groupRef.current;
    const thread = threadRef.current;
    if (!group || !thread) return;

    const proxy = { y: REST_Y };
    const timeline = gsap.timeline({
      onUpdate: () => paintSpider(group, thread, proxy.y),
    });

    timeline
      .to(proxy, { y: HANG_Y, duration: 1.5, ease: 'power2.inOut' })
      .to(proxy, { y: HANG_Y, duration: 0.4, ease: 'none' })
      .to(proxy, { y: REST_Y, duration: 1.3, ease: 'power2.inOut' });

    return () => {
      timeline.kill();
    };
  }, [replay, reduced]);

  if (reduced) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed right-[3vw] top-0 z-40 h-[520px] w-[120px] select-none sm:right-[5vw]"
    >
      <svg width="120" height="520" viewBox="0 0 120 520" fill="none">
        <line
          ref={threadRef}
          x1="60"
          y1="0"
          x2="60"
          y2="0"
          stroke="var(--gold-soft)"
          strokeOpacity="0.55"
          strokeWidth="1"
        />

        <g ref={groupRef} transform={`translate(0 ${REST_Y})`}>
          {LEG_PATHS.map((points, index) => (
            <g
              key={points}
              ref={(element) => {
                legsRef.current[index] = element;
              }}
            >
              <polyline
                points={points}
                stroke="var(--gold-soft)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={points}
                stroke="var(--brand-deep)"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ))}

          <ellipse
            cx="60"
            cy="16"
            rx="9"
            ry="11"
            fill="var(--brand-deep)"
            stroke="var(--gold)"
            strokeWidth="1"
          />

          <circle
            cx="60"
            cy="44"
            r="17"
            fill="var(--gold-soft)"
            stroke="var(--brand-deep)"
            strokeWidth="1.5"
          />

          {TICKS.map((deg) => (
            <line
              key={deg}
              x1="60"
              y1="30"
              x2="60"
              y2="33"
              stroke="var(--ink)"
              strokeOpacity="0.5"
              strokeWidth="1"
              transform={`rotate(${deg} 60 44)`}
            />
          ))}

          <line
            ref={hourRef}
            x1="60"
            y1="44"
            x2="60"
            y2="37.5"
            stroke="var(--ink)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            ref={minuteRef}
            x1="60"
            y1="44"
            x2="60"
            y2="34"
            stroke="var(--ink)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            ref={secondRef}
            x1="60"
            y1="46"
            x2="60"
            y2="31.5"
            stroke="var(--brand)"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          <circle cx="60" cy="44" r="1.2" fill="var(--ink)" />
        </g>
      </svg>
    </div>
  );
}
