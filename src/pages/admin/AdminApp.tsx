import { useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { endAdminSession, hasAdminSession } from './session';
import { DemoBadge } from '@/sections/admin/ui';
import Overview from '@/sections/admin/Overview';
import LinkManager from '@/sections/admin/LinkManager';
import AnalyticsEntry from '@/sections/admin/AnalyticsEntry';
import SpdkAdmin from '@/sections/admin/SpdkAdmin';
import Accounts from '@/sections/admin/Accounts';
import Audit from '@/sections/admin/Audit';

const NAV = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/pautan', label: 'Pautan', end: false },
  { to: '/admin/analitik', label: 'Analitik', end: false },
  { to: '/admin/spdk', label: 'SPDK', end: false },
  { to: '/admin/akaun', label: 'Akaun', end: false },
  { to: '/admin/audit', label: 'Audit', end: false },
];

/** W10. Demo shell: the session flag is a UI gate, not authentication. */
export default function AdminApp() {
  const navigate = useNavigate();
  const [authed, setAuthed] = useState(hasAdminSession);

  if (!authed) return <Navigate to="/admin/login" replace />;

  const logout = () => {
    endAdminSession();
    setAuthed(false);
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-svh bg-canvas">
      <a
        href="#kandungan"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[200] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-canvas"
      >
        Langkau ke kandungan
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur">
        <div className="page-container">
          <div className="flex h-14 items-center justify-between gap-3">
            <Link to="/admin" className="flex min-w-0 items-center gap-2.5">
              <img src="/brand/logo-mark-256.png" alt="" className="size-7 rounded-full" />
              <span className="font-condensed text-[13px] font-semibold uppercase tracking-[0.18em] text-ink">
                SMKKJ
              </span>
              <span className="hidden text-xs text-muted sm:inline">Pentadbir</span>
              <DemoBadge />
            </Link>

            <div className="flex shrink-0 items-center gap-1">
              <Link
                to="/"
                className="inline-flex h-8 items-center rounded-full px-3 text-sm text-ink-soft transition-colors hover:bg-canvas-warm hover:text-ink"
              >
                Lihat laman
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex h-8 items-center rounded-full border border-line px-3 text-sm text-ink-soft transition-colors hover:border-ink hover:text-ink"
              >
                Keluar
              </button>
            </div>
          </div>

          <div className="relative max-w-full">
            <nav
              aria-label="Navigasi pentadbir"
              className="-mx-1 max-w-full overflow-x-auto pb-2 [contain:paint]"
            >
              <ul className="flex min-w-max items-center gap-1">
                {NAV.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        cn(
                          'inline-flex h-8 items-center rounded-full px-3.5 text-sm transition-colors duration-200 motion-reduce:transition-none',
                          isActive
                            ? 'bg-brand text-primary-foreground'
                            : 'text-ink-soft hover:bg-canvas-warm hover:text-ink',
                        )
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-canvas to-transparent sm:hidden"
            />
          </div>
        </div>
      </header>

      <main id="kandungan" className="page-container pb-24 pt-8">
        <Routes>
          <Route index element={<Overview />} />
          <Route path="pautan" element={<LinkManager />} />
          <Route path="analitik" element={<AnalyticsEntry />} />
          <Route path="spdk" element={<SpdkAdmin />} />
          <Route path="akaun" element={<Accounts />} />
          <Route path="audit" element={<Audit />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>

        <p className="mt-16 border-t border-line pt-4 text-xs text-muted">
          Demo — data contoh, tiada sambungan pelayan. Tindakan di sini tidak mengubah laman awam.
        </p>
      </main>
    </div>
  );
}
