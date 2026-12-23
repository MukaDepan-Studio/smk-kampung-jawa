import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { Link } from 'react-router-dom';
import { NAV_LEFT, NAV_RIGHT, SCHOOL } from '@/data/school';
import { getLenis } from '@/lib/scroll';
import { ThemeToggle } from './ThemeToggle';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

const FOCUSABLE = 'a[href], button:not([disabled])';

function CloseGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" focusable="false">
      <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" />
    </svg>
  );
}

export function MobileMenu({ open, onClose, triggerRef }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    getLenis()?.stop();

    const focusable = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
        (el) => el.offsetParent !== null,
      );

    // Move focus into the dialog once it is painted.
    const focusFrame = requestAnimationFrame(() => {
      focusable()[0]?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      getLenis()?.start();
      triggerRef.current?.focus();
    };
  }, [open, onClose, triggerRef]);

  if (!open) return null;

  const items = [...NAV_LEFT, ...NAV_RIGHT];

  return (
    <div
      id="mobile-menu"
      ref={panelRef}
      className="mobile-menu"
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label="Menu utama"
    >
      <div className="mobile-menu__top">
        <button type="button" className="belt-icon-btn" onClick={onClose} aria-label="Tutup menu">
          <CloseGlyph />
        </button>
        <Link
          to="/"
          className="mobile-menu__brand"
          onClick={onClose}
          aria-label="SMK Kampung Jawa — laman utama"
        >
          <img src="/brand/logo-mark-256.png" alt="" width={48} height={48} />
        </Link>
        <ThemeToggle />
      </div>

      <nav className="mobile-menu__nav" aria-label="Navigasi utama">
        <ul className="mobile-menu__list">
          {items.map((item, index) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="mobile-menu__link"
                onClick={onClose}
                style={{ animationDelay: `${index * 40}ms` }}
              >
                <span className="mobile-menu__index">{String(index + 1).padStart(2, '0')}</span>
                {item.label}
              </Link>
              {item.children && (
                <ul className="mobile-menu__sub">
                  {item.children.map((child) => (
                    <li key={`${child.to}-${child.label}`}>
                      <Link to={child.to} onClick={onClose}>
                        {child.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="mobile-menu__foot">
        <p>{SCHOOL.address}</p>
        <Link to="/admin/login" className="mobile-menu__admin" onClick={onClose}>
          Masuk admin
        </Link>
      </div>
    </div>
  );
}
