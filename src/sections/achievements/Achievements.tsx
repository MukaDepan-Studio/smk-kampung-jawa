import { ACHIEVEMENTS, ACHIEVEMENT_LABELS } from '@/data/achievements';
import type { AchievementCategory } from '@/lib/types';
import { Ledger } from './Ledger';

/** Sekolah first: it holds the verified, source-backed records. */
const ORDER: AchievementCategory[] = ['sekolah', 'akademik', 'kokurikulum', 'anugerah'];

const CATEGORY_MEDIA: Record<AchievementCategory, string> = {
  sekolah: '/media/school-front.jpg',
  akademik: '/media/school-front.jpg',
  kokurikulum: '/media/school-aerial.jpg',
  anugerah: '/media/school-aerial.jpg',
};

export function Achievements() {
  return (
    <section id="pencapaian" className="section-y">
      <div className="page-container">
        <header className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] lg:items-end">
          <div>
            <p className="eyebrow">05 / Pencapaian</p>
            <h2 className="display-condensed mt-6 text-[clamp(44px,7vw,104px)] text-ink">
              REKOD{' '}
              <em className="display-serif not-italic normal-case text-[0.46em] tracking-[-0.02em]">yang</em>{' '}
              DIKIRA
            </h2>
          </div>

          <div className="max-w-md lg:justify-self-end">
            <p className="text-base leading-relaxed text-ink-soft">
              Empat kategori, satu piawaian. Setiap baris membawa tahun, peringkat dan status
              pengesahannya.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-gold-soft px-2.5 py-1 font-condensed text-[10px] font-semibold uppercase leading-none tracking-[0.18em] text-on-gold">
                Data demo
              </span>
              <span className="text-xs text-muted-foreground">Rekod belum disahkan oleh pihak sekolah.</span>
            </div>
          </div>
        </header>

        <div className="mt-16 divide-y divide-line border-t border-line md:mt-24">
          {ORDER.map((category, i) => (
            <Ledger
              key={category}
              index={String(i + 1).padStart(2, '0')}
              category={category}
              label={ACHIEVEMENT_LABELS[category]}
              rows={ACHIEVEMENTS.filter((row) => row.category === category)}
              image={CATEGORY_MEDIA[category]}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
