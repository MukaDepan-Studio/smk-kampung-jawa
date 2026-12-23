import { Link } from 'react-router-dom';
import { TeamLanyardRail, type TeamLanyardRailLabels } from '@/components/ui/team-lanyard-rail';
import { TEAM } from '@/data/team';
import { toLanyardMembers } from './teamAdapter';

const MEMBERS = toLanyardMembers(TEAM);

const LABELS: TeamLanyardRailLabels = {
  flip: 'Klik atau tekan Enter untuk meneliti lencana',
  back: 'Klik lagi atau Esc untuk menutup',
  show: 'Papar',
};

/** W6 — Pasukan: the leadership lanyard rail. */
export function TeamSection() {
  return (
    <section
      id="pasukan"
      aria-labelledby="pasukan-tajuk"
      className="scroll-mt-24 border-t border-line bg-canvas"
    >
      <div className="page-container section-y">
        <header className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div>
            <p className="eyebrow">06 / Pasukan</p>
            <h2
              id="pasukan-tajuk"
              className="display-condensed mt-6 text-[clamp(56px,9vw,132px)] text-ink"
            >
              Pasukan{' '}
              <em className="display-serif normal-case text-[0.46em] italic">sekolah</em>.
            </h2>
          </div>
          <p className="display-serif max-w-[30ch] text-lg text-ink-soft md:text-xl lg:pb-3 lg:text-right">
            Pengetua, penolong kanan dan ketua bidang yang menerajui SMK Kampung Jawa.
          </p>
        </header>

        {/* The rail carries its own paper + dot field; this wrapper lets it run to
            the section edges, then caps it at 1100px on wide screens. */}
        <div className="-mx-[clamp(20px,2.7vw,40px)] mt-14 md:mt-20">
          <div className="mx-auto w-full max-w-[1100px] [&>section>header]:hidden">
            <TeamLanyardRail
              items={MEMBERS}
              heading="Pasukan sekolah"
              caption="Jawatan teras pentadbiran dan kurikulum sekolah."
              labels={LABELS}
              autoplay
              interval={3200}
              action={
                <div className="flex flex-col items-center gap-2">
                  <Link
                    to="/organisasi"
                    className="rounded-full border border-line px-5 py-2.5 text-sm text-ink transition-colors hover:border-ink"
                  >
                    Lihat carta organisasi
                  </Link>
                  <p className="max-w-[36ch] text-[12px] leading-relaxed text-muted-foreground">
                    Nama penuh dan foto akan dipaparkan selepas kebenaran bertulis diterima.
                  </p>
                </div>
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}
