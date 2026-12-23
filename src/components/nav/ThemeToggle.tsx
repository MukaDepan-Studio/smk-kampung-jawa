import { useTheme } from './useTheme';

interface GlyphProps {
  show: boolean;
}

/** Inline sun/moon glyphs — no icon dependency. */
function SunGlyph({ show }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      data-show={show}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4L17 7M7 17l-1.6 1.6" />
    </svg>
  );
}

function MoonGlyph({ show }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      data-show={show}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6a8.7 8.7 0 1 0 11 11Z" />
    </svg>
  );
}

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className={className ? `belt-icon-btn ${className}` : 'belt-icon-btn'}
      onClick={toggleTheme}
      aria-label={isDark ? 'Tema gelap' : 'Tema cerah'}
      aria-pressed={isDark}
      title={isDark ? 'Tukar ke tema cerah' : 'Tukar ke tema gelap'}
    >
      <span className="belt-theme-icon" aria-hidden="true">
        <SunGlyph show={!isDark} />
        <MoonGlyph show={isDark} />
      </span>
    </button>
  );
}
