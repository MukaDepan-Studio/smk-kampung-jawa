import { PageShell } from '@/components/PageShell';
import { SCHOOL } from '@/data/school';

const MAP_URL = 'https://maps.google.com/?q=SMK+Kampung+Jawa+Klang';
const TEL_HREF = 'tel:+60333734348';

function PinGlyph() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="size-7"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 28s9-8.1 9-15a9 9 0 1 0-18 0c0 6.9 9 15 9 15Z" />
      <circle cx="16" cy="13" r="3.2" />
    </svg>
  );
}

export default function Hubungi() {
  return (
    <PageShell
      eyebrow="Hubungi"
      title="Datang berjumpa."
      intro="Kami di Jalan Raja Nong, Klang."
    >
      <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <dl className="border-t border-line">
          <div className="grid gap-1.5 border-b border-line py-5 sm:grid-cols-[150px_1fr] sm:gap-8">
            <dt className="eyebrow pt-1 text-ink-soft">Alamat</dt>
            <dd className="text-base text-ink">{SCHOOL.address}</dd>
          </div>

          <div className="grid gap-1.5 border-b border-line py-5 sm:grid-cols-[150px_1fr] sm:gap-8">
            <dt className="eyebrow pt-1 text-ink-soft">Telefon</dt>
            <dd>
              <a
                href={TEL_HREF}
                className="link-underline inline-block text-base text-ink transition-colors hover:text-ink-soft"
              >
                {SCHOOL.phone}
              </a>
            </dd>
          </div>

          <div className="grid gap-1.5 border-b border-line py-5 sm:grid-cols-[150px_1fr] sm:gap-8">
            <dt className="eyebrow pt-1 text-ink-soft">E-mel</dt>
            <dd>
              <a
                href={`mailto:${SCHOOL.email}`}
                className="link-underline inline-block break-words text-base text-ink transition-colors hover:text-ink-soft"
              >
                {SCHOOL.email}
              </a>
            </dd>
          </div>

          <div className="grid gap-1.5 border-b border-line py-5 sm:grid-cols-[150px_1fr] sm:gap-8">
            <dt className="eyebrow pt-1 text-ink-soft">Waktu pejabat</dt>
            <dd className="text-base text-ink">
              8.00 pagi – 4.30 petang
              <span className="mt-1 block text-sm text-ink-soft">Isnin–Jumaat</span>
            </dd>
          </div>
        </dl>

        <aside className="flex h-full flex-col justify-between gap-10 rounded-media border border-line bg-canvas-warm p-7 sm:p-8">
          <div>
            <span className="inline-flex size-14 items-center justify-center rounded-full bg-gold-soft text-brand-deep">
              <PinGlyph />
            </span>
            <p className="eyebrow mt-7 text-ink-soft">Lokasi</p>
            <p className="mt-3 max-w-[22ch] font-display text-2xl leading-tight text-ink">
              {SCHOOL.address}
            </p>
            <p className="mt-2 text-sm text-ink-soft">
              {SCHOOL.district} · {SCHOOL.state}
            </p>
          </div>

          <div>
            <a
              href={MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-3 rounded-full bg-brand px-6 py-3 text-sm font-medium text-gold-soft transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] hover:-translate-y-0.5"
            >
              Buka dalam Google Maps
              <span aria-hidden="true">↗</span>
              <span className="sr-only">(buka di tab baharu)</span>
            </a>
            <p className="mt-3 text-xs text-ink-soft">
              Peta statik. Pautan membuka tab baharu.
            </p>
          </div>
        </aside>
      </div>

      <section className="mt-16 border-t border-line pt-10" aria-labelledby="pibg-heading">
        <div className="grid gap-6 md:grid-cols-[200px_1fr] md:gap-10">
          <h2 id="pibg-heading" className="eyebrow pt-1 text-ink-soft">
            PIBG
          </h2>
          <div className="max-w-xl">
            <p className="font-display text-2xl leading-tight text-ink">
              Suara ibu bapa, guru dan komuniti.
            </p>
            <p className="mt-3 text-ink-soft">
              Untuk urusan PIBG, hubungi pejabat sekolah melalui e-mel. Pautan PIBG akan
              dikemas kini.
            </p>
            <a
              href={`mailto:${SCHOOL.email}`}
              className="link-underline mt-5 inline-block break-words text-sm text-ink transition-colors hover:text-ink-soft"
            >
              {SCHOOL.email}
            </a>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
