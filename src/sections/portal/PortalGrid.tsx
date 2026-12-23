import { useLayoutEffect, useRef } from 'react';
import '@fontsource-variable/fraunces/wght-italic.css';
import { gsap, prefersReducedMotion } from '@/lib/scroll';
import { PORTAL_LINKS } from '@/data/portal';
import { PortalCard } from './PortalCard';

/**
 * 02 — the six school portals, editable from /admin/pautan.
 * One screen at 1440×900: heading + two rows of three, all six visible.
 */
export function PortalGrid() {
  const root = useRef<HTMLElement>(null);

  const links = PORTAL_LINKS.filter((link) => link.visible).sort((a, b) => a.sort - b.sort);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('[data-portal-item]', el);
      if (items.length === 0) return;

      gsap.from(items, {
        y: 28,
        opacity: 0,
        duration: 0.9,
        ease: 'expo.out',
        stagger: 0.05,
        scrollTrigger: {
          trigger: el,
          start: 'top 78%',
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={root}
      id="portal"
      aria-labelledby="portal-title"
      className="section-y scroll-mt-24"
    >
      <div className="page-container">
        <div
          data-portal-item
          className="grid gap-x-10 gap-y-5 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-7">
            <p className="eyebrow flex items-center gap-2.5">
              <span aria-hidden="true" className="h-px w-6 bg-gold" />
              02 / PAUTAN
            </p>

            <h2 id="portal-title" className="mt-3 text-[clamp(40px,5.4vw,76px)] text-ink">
              <span className="display-condensed">SATU PUSAT,</span>{' '}
              <span className="display-serif text-[0.56em] italic">semua pautan.</span>
            </h2>
          </div>

          <p className="display-serif max-w-[46ch] text-[17px] leading-[1.5] text-ink-soft lg:col-span-4 lg:col-start-9 lg:border-t lg:border-line lg:pt-4">
            Enam pintu masuk ke sistem sekolah. Semua pautan boleh dikemas kini oleh pentadbir tanpa
            menyentuh kod.
          </p>
        </div>

        <ul role="list" className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((link, index) => (
            <li key={link.id} data-portal-item className="min-w-0">
              <PortalCard link={link} index={index} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
