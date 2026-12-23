import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FocusEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { NAV_LEFT, NAV_RIGHT } from '@/data/school';
import { MotionTrail } from './MotionTrail';
import { MobileMenu } from './MobileMenu';
import { ThemeToggle } from './ThemeToggle';
import './nav.css';

function activeToFor(pathname: string, hash: string): string | null {
  if (pathname === '/') {
    if (hash === '#sekolah') return '/#sekolah';
    if (hash === '#pencapaian') return '/#pencapaian';
    if (hash === '#pasukan') return '/organisasi';
    return null;
  }
  if (pathname === '/organisasi' || pathname === '/hubungi') return '/organisasi';
  const match = NAV_RIGHT.find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));
  return match ? match.to : null;
}

function canHover(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches;
}

function CaretGlyph() {
  return (
    <svg className="belt-link__caret" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M2.5 4.5 6 8l3.5-3.5" />
    </svg>
  );
}

function ProfileGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="8.4" r="3.4" />
      <path d="M5.2 19.2a7 7 0 0 1 13.6 0" />
    </svg>
  );
}

function BurgerGlyph() {
  return (
    <>
      <span />
      <span />
      <span />
    </>
  );
}

export function Navbar() {
  const { pathname, hash } = useLocation();
  const activeTo = activeToFor(pathname, hash);

  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeEl, setActiveEl] = useState<HTMLElement | null>(null);

  const navRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef(new Map<string, HTMLElement>());
  const closeTimer = useRef(0);
  const burgerRef = useRef<HTMLButtonElement | null>(null);

  const refSetters = useMemo(() => {
    const make = (to: string) => (el: HTMLElement | null) => {
      if (el) linkRefs.current.set(to, el);
      else linkRefs.current.delete(to);
    };
    const map = new Map<string, (el: HTMLElement | null) => void>();
    for (const item of [...NAV_LEFT, ...NAV_RIGHT]) map.set(item.to, make(item.to));
    return map;
  }, []);

  /* Scroll state: compress the pill past 80px. Passive + rAF throttled. */
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > 80);
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  /* Point the trail at whichever link the route says is active. */
  useEffect(() => {
    setActiveEl(activeTo ? linkRefs.current.get(activeTo) ?? null : null);
  }, [activeTo, pathname, hash]);

  /* A route change closes any menu that is open. */
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname, hash]);

  /* Never leave the overlay open when the layout grows to desktop. */
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 900) setMobileOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const openOnHover = useCallback((to: string) => {
    if (!canHover()) return;
    window.clearTimeout(closeTimer.current);
    setOpenMenu(to);
  }, []);

  const scheduleClose = useCallback(() => {
    if (!canHover()) return;
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 150);
  }, []);

  const handleBlur = useCallback((event: FocusEvent<HTMLLIElement>) => {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !event.currentTarget.contains(next)) setOpenMenu(null);
  }, []);

  /* Escape closes and returns focus to the trigger. */
  useEffect(() => {
    if (!openMenu) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      linkRefs.current.get(openMenu)?.focus();
      setOpenMenu(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [openMenu]);

  /* A tap anywhere outside the open item closes it (touch has no mouseleave). */
  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (event: PointerEvent) => {
      const root = document.querySelector('[data-belt-open="true"]');
      if (root && event.target instanceof Node && root.contains(event.target)) return;
      setOpenMenu(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [openMenu]);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  const renderItem = (item: (typeof NAV_LEFT)[number]) => {
    const isOpen = openMenu === item.to;
    const isActive = activeTo === item.to;
    const ref = refSetters.get(item.to);

    if (!item.children) {
      return (
        <li key={item.to} className="belt-item">
          <Link
            ref={ref}
            to={item.to}
            className="belt-link"
            data-active={isActive}
            aria-current={isActive ? 'page' : undefined}
          >
            {item.label}
          </Link>
        </li>
      );
    }

    const menuId = `belt-menu-${item.to.replace(/[^a-z]/gi, '')}`;

    return (
      <li
        key={item.to}
        className="belt-item"
        data-open={isOpen}
        data-belt-open={isOpen ? 'true' : undefined}
        onMouseEnter={() => openOnHover(item.to)}
        onMouseLeave={scheduleClose}
        onBlur={handleBlur}
      >
        <button
          ref={ref}
          type="button"
          className="belt-link"
          data-active={isActive}
          aria-expanded={isOpen}
          aria-haspopup="true"
          aria-controls={menuId}
          onClick={() => setOpenMenu((prev) => (prev === item.to ? null : item.to))}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setOpenMenu(item.to);
            }
          }}
        >
          {item.label}
          <CaretGlyph />
        </button>

        {isOpen && (
          <div className="belt-menu" id={menuId}>
            <ul>
              {item.children.map((child) => (
                <li key={`${child.to}-${child.label}`}>
                  <Link to={child.to} className="belt-menu__link" onClick={() => setOpenMenu(null)}>
                    <span className="belt-menu__label">{child.label}</span>
                    {child.description && <span className="belt-menu__desc">{child.description}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </li>
    );
  };

  return (
    <header className="belt-header" data-scrolled={scrolled ? 'true' : 'false'}>
      <div className="belt-shell">
        <div className="belt-pill">
          <nav ref={navRef} className="belt-nav" aria-label="Navigasi utama">
            <ul className="belt-group belt-group--left">{NAV_LEFT.map(renderItem)}</ul>
            <span className="belt-gap" aria-hidden="true" />
            <ul className="belt-group belt-group--right">
              {NAV_RIGHT.map(renderItem)}
              <li className="belt-actions">
                <ThemeToggle />
                <Link to="/admin/login" className="belt-profile" aria-label="Masuk admin">
                  <ProfileGlyph />
                </Link>
              </li>
            </ul>
            <MotionTrail containerRef={navRef} activeEl={activeEl} />
          </nav>

          <div className="belt-mobile">
            <button
              ref={burgerRef}
              type="button"
              className="belt-burger"
              aria-label="Buka menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              onClick={() => setMobileOpen(true)}
            >
              <BurgerGlyph />
            </button>
            <ThemeToggle />
          </div>

          <Link to="/" className="belt-medallion" aria-label="SMK Kampung Jawa — laman utama">
            <img src="/brand/logo-mark-256.png" alt="" width={62} height={62} decoding="async" />
          </Link>
        </div>
      </div>

      <MobileMenu open={mobileOpen} onClose={closeMobile} triggerRef={burgerRef} />
    </header>
  );
}
