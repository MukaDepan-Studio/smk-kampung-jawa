import { MARQUEE_WORDS } from '@/data/school';

const ROW_FORWARD = MARQUEE_WORDS;
const ROW_REVERSE = [...MARQUEE_WORDS].reverse();

const SR_SENTENCE = MARQUEE_WORDS.join(' · ');

/** One seamless half of the belt; duplicated twice inside the track. */
function Belt({ words, reverse }: { words: string[]; reverse?: boolean }) {
  return (
    <div
      className={`smkkj-marquee-track ${reverse ? 'smkkj-marquee-track--reverse' : ''}`}
      aria-hidden="true"
    >
      {[0, 1].map((copy) => (
        <span key={copy} className="flex shrink-0 items-center">
          {words.map((word) => (
            <span key={`${copy}-${word}`} className="flex items-center">
              <span className="px-[0.35em]">{word}</span>
              <span className="text-ink/35">·</span>
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}

/**
 * Gold conveyor belt directly under the hero.
 * Two rows, opposite directions, 70s / 78s linear, seamless 2× duplication.
 */
export function Marquee() {
  return (
    <div className="smkkj-marquee relative w-full overflow-hidden border-y border-ink/10 bg-gold py-3 text-on-gold">
      <style>{`
        .smkkj-marquee-track {
          display: flex;
          width: max-content;
          animation-name: smkkj-marquee-forward;
          animation-duration: 70s;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          will-change: transform;
        }
        .smkkj-marquee-track--reverse {
          animation-name: smkkj-marquee-reverse;
          animation-duration: 78s;
        }
        .smkkj-marquee:hover .smkkj-marquee-track {
          animation-play-state: paused;
        }
        @keyframes smkkj-marquee-forward {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes smkkj-marquee-reverse {
          from { transform: translate3d(-50%, 0, 0); }
          to { transform: translate3d(0, 0, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .smkkj-marquee-track {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>

      <p className="sr-only">{SR_SENTENCE}</p>

      <div className="flex flex-col gap-1">
        <div className="font-condensed text-[clamp(28px,4vw,56px)] font-bold uppercase leading-none tracking-[-0.01em]">
          <Belt words={ROW_FORWARD} />
        </div>
        <div className="font-condensed text-[clamp(28px,4vw,56px)] font-bold uppercase leading-none tracking-[-0.01em]">
          <Belt words={ROW_REVERSE} reverse />
        </div>
      </div>
    </div>
  );
}
