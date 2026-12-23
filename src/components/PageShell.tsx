import type { ReactNode } from 'react';

interface PageShellProps {
  eyebrow: string;
  title: string;
  intro?: string;
  children?: ReactNode;
}

export function PageShell({ eyebrow, title, intro, children }: PageShellProps) {
  return (
    <div className="page-container pb-24 pt-36">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="display-serif mt-4 max-w-3xl text-5xl md:text-6xl">{title}</h1>
      {intro && <p className="mt-6 max-w-2xl text-lg text-ink-soft">{intro}</p>}
      <div className="mt-14">{children}</div>
    </div>
  );
}
