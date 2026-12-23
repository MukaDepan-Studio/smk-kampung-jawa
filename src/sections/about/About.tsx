import type { ReactNode } from 'react';
import { FACTS, SCHOOL } from '@/data/school';
import { Timeline } from './Timeline';
import { Facilities } from './Facilities';

const KURIKULUM = [
  {
    title: 'KSSM',
    body: 'Standard kandungan dan standard pembelajaran kebangsaan untuk menengah rendah dan menengah atas.',
  },
  {
    title: 'STEM',
    body: 'Sains, teknologi, kejuruteraan dan matematik sebagai satu pendekatan merentas mata pelajaran.',
  },
  {
    title: 'Pentaksiran',
    body: 'Pentaksiran Bilik Darjah sepanjang tahun, di samping peperiksaan awam.',
  },
];

const KOKURIKULUM = [
  {
    title: 'Badan Beruniform',
    units: ['Kadet Polis', 'Pengakap', 'Kadet Remaja Sekolah'],
  },
  {
    title: 'Kelab & Persatuan',
    units: ['Kelab STEM', 'Kelab Bahasa', 'Kelab Rukun Negara'],
  },
  {
    title: 'Sukan & Permainan',
    units: ['Bola Sepak', 'Badminton', 'Olahraga'],
  },
];

function DraftChip() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-gold-soft px-2.5 py-1 font-condensed text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-deep">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-deep" />
      Draf
    </span>
  );
}

interface BlockProps {
  label: string;
  children: ReactNode;
}

/** Editorial split: 1fr label / 2.2fr content, 64px gap, hairline between blocks. */
function Block({ label, children }: BlockProps) {
  return (
    <div className="grid gap-6 border-t border-line py-12 md:grid-cols-[1fr_2.2fr] md:gap-16 md:py-16">
      <div className="md:sticky md:top-28 md:self-start">
        <p className="eyebrow">{label}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function About() {
  return (
    <section id="sekolah" aria-labelledby="sekolah-title" className="page-container section-y">
      <header className="pb-12 md:pb-16">
        <p className="eyebrow">Tentang sekolah</p>
        <h2
          id="sekolah-title"
          className="display-serif mt-4 text-[clamp(32px,4vw,56px)] text-ink"
        >
          SMK Kampung Jawa, Klang.
        </h2>
        <p className="mt-4 text-[15px] text-ink-soft">
          Ditubuhkan {SCHOOL.founded} · {SCHOOL.address}
        </p>
      </header>

      <Block label="01 / Profil">
        <p className="display-serif max-w-[24ch] text-[clamp(26px,2.8vw,42px)] leading-[1.12] text-ink">
          Sekolah yang dibina atas satu keyakinan: setiap murid boleh.
        </p>

        <dl className="mt-10 grid gap-x-10 sm:grid-cols-2">
          {FACTS.map((fact) => (
            <div key={fact.label} className="border-t border-line py-3.5">
              <dt className="eyebrow">{fact.label}</dt>
              <dd className="mt-1.5 text-[15px] leading-snug text-ink">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </Block>

      <Block label="02 / Legasi">
        <p className="max-w-[56ch] text-[17px] leading-[1.6] text-ink-soft">
          Lima titik masa, daripada pembukaan sekolah pada 1997 hingga platform digital pada 2027.
        </p>
        <div className="mt-10">
          <Timeline />
        </div>
      </Block>

      <Block label="03 / Visi">
        <div className="mb-8">
          <DraftChip />
        </div>

        <div className="grid gap-10 sm:grid-cols-2">
          <div>
            <p className="eyebrow">Visi</p>
            <p className="display-serif mt-3 text-[clamp(20px,1.9vw,27px)] leading-[1.28] text-ink">
              Menjadi sekolah yang melahirkan generasi berilmu, berakhlak dan berdaya saing.
            </p>
          </div>
          <div>
            <p className="eyebrow">Misi</p>
            <p className="display-serif mt-3 text-[clamp(20px,1.9vw,27px)] leading-[1.28] text-ink">
              Menyediakan pendidikan holistik melalui pengajaran berkualiti, kokurikulum yang hidup
              dan sahsiah yang kukuh.
            </p>
          </div>
        </div>
      </Block>

      <Block label="04 / Kurikulum">
        <p className="max-w-[62ch] text-[17px] leading-[1.6] text-ink-soft">
          KSSM menetapkan standard kandungan dan standard pembelajaran untuk menengah rendah dan
          atas. Pengajaran di SMKKJ menyusun kandungan itu pada tiga paksi.
        </p>

        <ul className="mt-8">
          {KURIKULUM.map((item, index) => (
            <li key={item.title} className="border-t border-line py-4">
              <div className="grid gap-1.5 sm:grid-cols-[3rem_9rem_1fr] sm:items-baseline sm:gap-4">
                <span className="eyebrow">0{index + 1}</span>
                <h3 className="display-serif text-[19px] leading-tight text-ink">{item.title}</h3>
                <p className="text-[15px] leading-relaxed text-ink-soft">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Block>

      <Block label="05 / Kokurikulum">
        <div className="mb-8">
          <DraftChip />
        </div>

        <p className="max-w-[58ch] text-[17px] leading-[1.6] text-ink-soft">
          Tiga kategori unit. Setiap murid memilih satu unit daripada setiap kategori.
        </p>

        <div className="mt-8 grid gap-8 sm:grid-cols-3">
          {KOKURIKULUM.map((group) => (
            <div key={group.title} className="border-t border-line pt-4">
              <h3 className="font-condensed text-[12px] font-semibold uppercase tracking-[0.14em] text-ink">
                {group.title}
              </h3>
              <ul className="mt-3 space-y-1.5 pl-4 marker:text-gold-ink">
                {group.units.map((unit) => (
                  <li key={unit} className="list-disc text-[15px] leading-snug text-ink-soft">
                    {unit}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Block>

      <Block label="06 / Kemudahan">
        <Facilities />
      </Block>
    </section>
  );
}
