import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/scroll';

interface Stat {
  value: number;
  label: string;
  meta: string;
  /** Years must never carry a thousands separator. */
  year?: boolean;
}

const STATS: Stat[] = [
  { value: 2137, label: 'Murid', meta: '2009' },
  { value: 132, label: 'Guru', meta: '2009' },
  { value: 2016, label: 'Sekolah Amanah', meta: 'Pengiktirafan KPM', year: true },
  { value: 2022, label: 'Finalis dunia', meta: "World's Best School Prize", year: true },
];

const formatter = new Intl.NumberFormat('en-US');

function formatValue(stat: Stat | undefined, value: number) {
  if (!stat) return String(value);
  return stat.year ? String(value) : formatter.format(value);
}

export function StatsBand() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const numberRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (prefersReducedMotion()) return;

    const write = (values: number[]) => {
      values.forEach((value, index) => {
        const node = numberRefs.current[index];
        if (node) node.textContent = formatValue(STATS[index], value);
      });
    };

    const proxies = STATS.map(() => ({ v: 0 }));
    let tween: gsap.core.Tween | null = null;

    const trigger = ScrollTrigger.create({
      trigger: root,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        write(STATS.map(() => 0));
        tween = gsap.to(proxies, {
          v: (index: number) => STATS[index]?.value ?? 0,
          duration: 1.4,
          stagger: 0.08,
          ease: 'power2.out',
          onUpdate: () => write(proxies.map((proxy) => Math.round(proxy.v))),
          onComplete: () => write(STATS.map((stat) => stat.value)),
        });
      },
    });

    return () => {
      trigger.kill();
      tween?.kill();
    };
  }, []);

  return (
    <section id="statistik" aria-labelledby="statistik-title" className="bg-brand-deep">
      <div ref={rootRef} className="page-container section-y">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="statistik-title" className="eyebrow text-gold">
            Statistik sekolah
          </h2>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-3 py-1 font-condensed text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
            Data sejarah · 2009
          </span>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 md:gap-x-0 md:gap-y-0">
          {STATS.map((stat, index) => {
            const finalText = formatValue(stat, stat.value);

            return (
              <li
                key={stat.label}
                className="border-t border-gold/30 pt-5 md:border-l md:pl-6 md:first:border-l-0 md:first:pl-0"
              >
                <p
                  aria-hidden="true"
                  className="font-condensed text-[clamp(48px,7vw,96px)] font-bold leading-[0.9] tracking-[-0.045em] tabular-nums text-gold-soft"
                  style={{ minWidth: `${finalText.length}ch` }}
                >
                  <span
                    ref={(node) => {
                      numberRefs.current[index] = node;
                    }}
                  >
                    {finalText}
                  </span>
                </p>
                <span className="sr-only">{finalText}</span>

                <p className="eyebrow mt-3 text-gold">{stat.label}</p>
                <p className="mt-1 text-[12px] leading-snug text-gold-soft/70">{stat.meta}</p>
              </li>
            );
          })}
        </ul>

        <div className="mt-12 flex flex-wrap items-end justify-between gap-6 border-t border-gold/25 pt-6">
          <p className="max-w-[62ch] text-[12px] leading-relaxed text-gold-soft/70">
            Sumber: rekod awam KPM · 2009; pengiktirafan Sekolah Amanah · 2016; T4 Education · 2022.
          </p>
          <Link
            to="/dashboard"
            className="group inline-flex items-center gap-2 font-condensed text-[12px] font-semibold uppercase tracking-[0.14em] text-gold-soft transition-colors duration-300 hover:text-gold"
          >
            Lihat dashboard
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
