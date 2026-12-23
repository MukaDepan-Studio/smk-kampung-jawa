import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/scroll';
import { cn } from '@/lib/utils';

interface Plate {
  src: string;
  alt: string;
  caption: string;
  frame: string;
  span: string;
  position: string;
  /** Abstract stand-in plate: blend it into the brand green instead of showing raw gradient. */
  blend?: boolean;
}

const PLATES: Plate[] = [
  {
    src: '/media/school-front.jpg',
    alt: 'Blok A Sekolah Menengah Kebangsaan Kampung Jawa dilihat dari halaman sekolah.',
    caption: '01 · Blok A, hadapan',
    frame: 'aspect-[4/3]',
    span: 'md:col-span-7',
    position: 'object-[50%_45%]',
  },
  {
    src: '/media/school-front.jpg',
    alt: 'Laluan berbumbung di sisi Blok A, dengan khemah dan halaman berturap.',
    caption: '02 · Laluan berbumbung',
    frame: 'aspect-[3/4]',
    span: 'md:col-span-5 md:mt-16',
    position: 'object-[16%_62%]',
  },
  {
    src: '/media/school-aerial.jpg',
    alt: 'Sayap kiri blok sekolah dan laluan berturap di hadapan pintu masuk.',
    caption: '03 · Sayap kiri',
    frame: 'aspect-square',
    span: 'md:col-span-4',
    position: 'object-[18%_52%]',
  },
  {
    src: '/media/school-aerial.jpg',
    alt: 'Pintu masuk utama sekolah dengan deretan bendera negeri dan Jalur Gemilang.',
    caption: '04 · Pintu masuk',
    frame: 'aspect-[16/9]',
    span: 'md:col-span-8',
    position: 'object-[50%_58%]',
  },
];

/**
 * Asymmetric four-plate editorial grid. Each frame carries an 80px-taller image that
 * travels ±40px on scroll — desktop and motion-safe only.
 */
export function Facilities() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const frames = Array.from(root.querySelectorAll<HTMLElement>('[data-parallax]'));

      frames.forEach((frame) => {
        const media = frame.querySelector<HTMLElement>('img');
        if (!media) return;

        gsap.fromTo(
          media,
          { y: 40 },
          {
            y: -40,
            ease: 'none',
            scrollTrigger: {
              trigger: frame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef} className="grid grid-cols-1 items-start gap-4 md:grid-cols-12 md:gap-6">
      {PLATES.map((plate) => (
        <figure key={plate.caption} className={cn('min-w-0', plate.span)}>
          <div
            data-parallax
            className={cn(
              'relative isolate overflow-hidden rounded-media',
              plate.blend ? 'bg-brand-deep' : 'bg-brand-soft',
              plate.frame,
            )}
          >
            <img
              src={plate.src}
              alt={plate.alt}
              loading="lazy"
              decoding="async"
              className={cn(
                'absolute inset-x-0 top-[-40px] h-[calc(100%+80px)] w-full object-cover',
                plate.position,
                plate.blend && 'mix-blend-luminosity [filter:brightness(0.7)_contrast(1.5)]',
              )}
            />
          </div>
          <figcaption className="mt-2 text-[7px] font-medium uppercase leading-none tracking-[0.2em] text-ink-soft">
            {plate.caption}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
