import { Link } from 'react-router-dom';
import { SCHOOL } from '@/data/school';
import { PreFooter } from './PreFooter';

const MAP_URL = 'https://maps.google.com/?q=SMK+Kampung+Jawa+Klang';

const SEKOLAH_LINKS = [
  { label: 'Tentang', to: '/#sekolah' },
  { label: 'Pencapaian', to: '/#pencapaian' },
  { label: 'Organisasi', to: '/organisasi' },
  { label: 'Hubungi', to: '/hubungi' },
] as const;

const AKSES_LINKS = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'DataFilter', to: '/datafilter' },
  { label: 'SPDK', to: '/spdk' },
  { label: 'Masuk admin', to: '/admin/login' },
] as const;

function ArrowGlyph() {
  return (
    <span aria-hidden="true" className="text-[0.85em] leading-none">
      ↗
    </span>
  );
}

export function Footer() {
  return (
    <footer className="relative">
      <PreFooter />

      <div className="relative z-10 border-t border-line bg-canvas-warm">
        <div className="page-container py-16 md:py-20 lg:py-24">
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr] lg:gap-10">
            <div>
              <Link
                to="/"
                className="inline-flex items-center gap-3"
                aria-label={`${SCHOOL.short} — laman utama`}
              >
                <img
                  src="/brand/logo-mark-256.png"
                  alt=""
                  width={48}
                  height={48}
                  loading="lazy"
                  decoding="async"
                  className="size-12 rounded-full"
                />
                <span className="flex flex-col">
                  <span className="font-condensed text-lg font-bold uppercase tracking-[0.14em] leading-none">
                    SMKKJ
                  </span>
                  <span className="mt-1 text-xs text-ink-soft">{SCHOOL.short}</span>
                </span>
              </Link>
              <p className="mt-6 max-w-xs text-sm leading-relaxed text-ink-soft">
                {SCHOOL.motto} · Sejak {SCHOOL.founded}
              </p>
            </div>

            <nav aria-labelledby="footer-sekolah">
              <h2 id="footer-sekolah" className="eyebrow mb-5 text-ink-soft">
                Sekolah
              </h2>
              <ul className="flex flex-col gap-3 text-sm">
                {SEKOLAH_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="link-underline inline-block text-ink-soft transition-colors hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-labelledby="footer-akses">
              <h2 id="footer-akses" className="eyebrow mb-5 text-ink-soft">
                Akses
              </h2>
              <ul className="flex flex-col gap-3 text-sm">
                {AKSES_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="link-underline inline-block text-ink-soft transition-colors hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className="eyebrow mb-5 text-ink-soft">Hubungi</h2>
              <address className="flex flex-col gap-3 text-sm not-italic text-ink-soft">
                <span className="max-w-[26ch]">{SCHOOL.address}</span>
                <a
                  href="tel:+60333734348"
                  className="link-underline inline-block w-fit transition-colors hover:text-ink"
                >
                  {SCHOOL.phone}
                </a>
                <a
                  href={`mailto:${SCHOOL.email}`}
                  className="link-underline inline-block w-fit break-words transition-colors hover:text-ink"
                >
                  {SCHOOL.email}
                </a>
                <a
                  href={MAP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline inline-flex w-fit items-center gap-2 transition-colors hover:text-ink"
                >
                  Buka dalam Maps
                  <ArrowGlyph />
                  <span className="sr-only">(buka di tab baharu)</span>
                </a>
              </address>
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-6 border-t border-line pt-6 md:flex-row md:items-center md:justify-between">
            <p className="text-xs text-ink-soft">
              © {SCHOOL.year} {SCHOOL.short}
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 text-xs">
              <Link
                to="/dasar-privasi"
                className="link-underline inline-block text-ink-soft transition-colors hover:text-ink"
              >
                Dasar Privasi
              </Link>
              <Link
                to="/dasar-privasi#aksesibiliti"
                className="link-underline inline-block text-ink-soft transition-colors hover:text-ink"
              >
                Aksesibiliti
              </Link>
              <Link
                to="/admin/login"
                className="inline-flex min-h-11 items-center rounded-full border border-line px-5 py-2 text-xs font-medium text-ink transition-colors hover:border-ink"
              >
                Masuk admin
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
