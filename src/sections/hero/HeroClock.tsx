import { formatClock, handAngles } from './time';
import { useNow } from './useNow';

interface HeroClockProps {
  /** Replays the spider's drop. */
  onReplay: () => void;
}

const TICKS = [0, 90, 180, 270];

/**
 * Live analog + digital clock at the hero's top-right.
 * The whole widget is the spider's replay control.
 */
export function HeroClock({ onReplay }: HeroClockProps) {
  const now = useNow();
  const angles = handAngles(now);

  return (
    <button
      type="button"
      onClick={onReplay}
      aria-label="Jam sekolah. Main semula labah-labah."
      className="group flex items-center gap-3 rounded-full border border-gold-soft/25 bg-brand-deep/40 py-1.5 pl-2 pr-4 text-left text-gold-soft transition-colors duration-300 hover:border-gold hover:text-gold-soft focus-visible:outline-gold"
    >
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
        <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeOpacity="0.3" />
        {TICKS.map((deg) => (
          <line
            key={deg}
            x1="20"
            y1="3.5"
            x2="20"
            y2="6"
            stroke="currentColor"
            strokeOpacity="0.55"
            strokeWidth="1"
            transform={`rotate(${deg} 20 20)`}
          />
        ))}
        <line
          x1="20"
          y1="20"
          x2="20"
          y2="13"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(${angles.hour} 20 20)`}
        />
        <line
          x1="20"
          y1="20"
          x2="20"
          y2="9.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          transform={`rotate(${angles.minute} 20 20)`}
        />
        <line
          x1="20"
          y1="22.5"
          x2="20"
          y2="7"
          stroke="var(--gold)"
          strokeWidth="1"
          strokeLinecap="round"
          transform={`rotate(${angles.second} 20 20)`}
        />
        <circle cx="20" cy="20" r="1.5" fill="currentColor" />
      </svg>

      <span className="flex flex-col">
        <span className="font-condensed text-[13px] font-semibold leading-none tabular-nums tracking-[0.14em]">
          {formatClock(now)}
        </span>
        <span className="mt-1 font-condensed text-[9px] font-semibold uppercase leading-none tracking-[0.2em] text-gold-soft/55">
          MYT · Main semula
        </span>
      </span>
    </button>
  );
}
