import { DASHBOARD_YEARS } from '@/data/metrics';
import { cn } from '@/lib/utils';
import { DEMO_SOURCE, UPDATED_AT, formatUpdatedAt } from './dashboardData';

interface DashboardHeaderProps {
  year: string;
  onYearChange: (year: string) => void;
}

export function YearSelector({
  year,
  onYearChange,
  className,
}: DashboardHeaderProps & { className?: string }) {
  return (
    <div
      role="group"
      aria-label="Tahun akademik"
      className={cn(
        'inline-flex flex-wrap items-center gap-0.5 rounded-full border border-line bg-surface p-1',
        className,
      )}
    >
      {DASHBOARD_YEARS.map((option) => {
        const active = option === year;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onYearChange(option)}
            className={cn(
              'rounded-full px-3 py-1.5 font-condensed text-[12px] font-semibold tabular-nums transition-colors duration-300',
              active
                ? 'bg-gold text-brand-deep'
                : 'text-ink-soft hover:bg-canvas-warm hover:text-ink',
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

export function DashboardHeader({ year, onYearChange }: DashboardHeaderProps) {
  return (
    <header className="border-b border-line pb-8 md:pb-10">
      <p className="eyebrow">Dashboard</p>

      <h1 className="display-serif mt-4 max-w-4xl text-[clamp(36px,5.4vw,76px)]">
        Data sekolah, dalam satu pandangan.
      </h1>

      <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-ink-soft md:text-lg">
        Enrolmen, demografi, guru dan kehadiran dalam satu tempat. Angka agregat sahaja — tiada
        data murid individu.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
        <YearSelector year={year} onYearChange={onYearChange} />
        <span className="inline-flex items-center gap-2 rounded-full bg-gold px-3 py-1.5 font-condensed text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-deep">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-deep" />
          Data demo
        </span>
        <p className="text-[12px] text-muted">Kemas kini terakhir: {formatUpdatedAt(UPDATED_AT)}</p>
      </div>

      <p className="mt-4 max-w-3xl text-[11.5px] leading-relaxed text-muted">
        Sumber: {DEMO_SOURCE}. Semua angka adalah contoh sehingga pengesahan pihak sekolah; tiada
        rekod murid individu dipaparkan atau dimuat turun.
      </p>
    </header>
  );
}
