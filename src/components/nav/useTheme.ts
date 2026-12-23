import { useCallback, useEffect, useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'smkkj:theme';
const listeners = new Set<() => void>();

let current: Theme | null = null;

function prefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function readStored(): Theme | null {
  if (typeof window === 'undefined') return null;
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function apply(theme: Theme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
}

function snapshot(): Theme {
  if (current === null) {
    current = readStored() ?? (prefersDark() ? 'dark' : 'light');
    apply(current);
  }
  return current;
}

function emit(): void {
  for (const listener of listeners) listener();
}

export function setTheme(theme: Theme): void {
  current = theme;
  apply(theme);
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* storage can be blocked; the theme still applies for this visit */
  }
  emit();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/* Resolve and apply before React mounts so the shell never flashes the
   wrong surface colour. */
if (typeof window !== 'undefined') snapshot();

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, snapshot, () => 'light' as Theme);

  useEffect(() => {
    apply(theme);
  }, [theme]);

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => {
      // A stored choice always wins over the system preference.
      if (readStored() !== null) return;
      current = event.matches ? 'dark' : 'light';
      apply(current);
      emit();
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(snapshot() === 'dark' ? 'light' : 'dark');
  }, []);

  return { theme, toggleTheme };
}
