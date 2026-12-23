import './footer.css';

/**
 * The band that pins at the top of the viewport while the footer body
 * slides over it. Purely structural — no scroll listeners.
 */
export function PreFooter() {
  return (
    <div className="prefooter-band">
      <div className="prefooter-inner">
        <p className="eyebrow flex items-center gap-3 text-ink-soft">
          <span aria-hidden="true" className="inline-block h-px w-8 bg-gold" />
          Klang, Selangor
        </p>
        <div className="prefooter-stack">
          <span className="prefooter-word" aria-hidden="true">
            SMKKJ
          </span>
          <p className="prefooter-motto">Ilmu Tonggak Jaya.</p>
        </div>
      </div>
    </div>
  );
}
