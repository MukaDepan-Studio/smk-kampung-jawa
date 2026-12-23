interface PlaceholderProps {
  id?: string;
  label: string;
  note: string;
  minHeight?: string;
}

/** Temporary Wave 0 surface. Each workstream replaces its own section. */
export function Placeholder({ id, label, note, minHeight = '60svh' }: PlaceholderProps) {
  return (
    <section id={id} className="page-container section-y" style={{ minHeight }}>
      <p className="eyebrow">{label}</p>
      <h2 className="display-serif mt-4 max-w-2xl text-4xl text-ink">{note}</h2>
      <p className="mt-6 max-w-md text-sm text-muted">
        Placeholder. The owning workstream replaces this file.
      </p>
    </section>
  );
}
