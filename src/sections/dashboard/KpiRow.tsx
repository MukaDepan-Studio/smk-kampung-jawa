import { Sparkline } from '@/components/charts/Sparkline';
import { formatNumber } from '@/components/charts/chartUtils';
import { cn } from '@/lib/utils';
import {
  ATTENDANCE_TARGET,
  CLASSROOM_COUNT,
  CURRENT_YEAR,
  attendanceRows,
  changeFromPrevious,
  rowsFor,
  schoolSeries,
  schoolValue,
} from './dashboardData';

interface Delta {
  text: string;
  direction: 'up' | 'down' | 'flat';
}

interface KpiCard {
  label: string;
  value: string;
  unit?: string;
  period: string;
  delta: Delta;
  spark?: { values: number[]; highlightLast: boolean };
}

function deltaArrow(direction: Delta['direction']): string {
  if (direction === 'up') return '↑';
  if (direction === 'down') return '↓';
  return '·';
}

function buildCards(year: string): KpiCard[] {
  const series = schoolSeries();
  const students = schoolValue(year);
  const teachers = rowsFor(year, 'teacher').find((row) => row.key === 'Jumlah guru');
  const attendance = attendanceRows(year);
  const latest = attendance[attendance.length - 1];
  const change = changeFromPrevious(year);

  const studentValue = students !== null ? formatNumber(students) : '—';
  let studentDelta: Delta = { text: 'Tiada siri data bagi tahun ini.', direction: 'flat' };
  if (change) {
    if (change.difference === 0) {
      studentDelta = { text: `Tiada perubahan berbanding ${change.previousYear}.`, direction: 'flat' };
    } else {
      const verb = change.difference > 0 ? 'Naik' : 'Turun';
      studentDelta = {
        text: `${verb} ${formatNumber(Math.abs(change.difference))} (${Math.abs(change.percent).toFixed(1)}%) berbanding ${change.previousYear}.`,
        direction: change.difference > 0 ? 'up' : 'down',
      };
    }
  }

  const teacherDelta: Delta =
    teachers && students !== null
      ? {
          text: `Nisbah 1 guru : ${Math.round(students / teachers.value)} murid.`,
          direction: 'flat',
        }
      : { text: `Tiada siri guru bagi ${year}.`, direction: 'flat' };

  const classDelta: Delta =
    students !== null && year === CURRENT_YEAR
      ? {
          text: `Lebih kurang ${Math.round(students / CLASSROOM_COUNT)} murid setiap kelas.`,
          direction: 'flat',
        }
      : { text: `Tiada siri kelas bagi ${year}.`, direction: 'flat' };

  const attendanceDelta: Delta = latest
    ? latest.value >= ATTENDANCE_TARGET
      ? {
          text: `${(latest.value - ATTENDANCE_TARGET).toFixed(1)} mata peratus melebihi sasaran ${ATTENDANCE_TARGET}%.`,
          direction: 'up',
        }
      : {
          text: `${(ATTENDANCE_TARGET - latest.value).toFixed(1)} mata peratus bawah sasaran ${ATTENDANCE_TARGET}%.`,
          direction: 'down',
        }
    : { text: `Tiada rekod kehadiran bagi ${year}.`, direction: 'flat' };

  return [
    {
      label: 'Jumlah murid',
      value: studentValue,
      unit: students !== null ? 'murid' : undefined,
      period: `Tahun ${year}`,
      delta: studentDelta,
      spark: students !== null
        ? { values: series.map((point) => point.value), highlightLast: true }
        : undefined,
    },
    {
      label: 'Jumlah guru',
      value: teachers ? formatNumber(teachers.value) : '—',
      unit: teachers ? 'guru' : undefined,
      period: `Tahun ${year}`,
      delta: teacherDelta,
    },
    {
      label: 'Bilangan kelas',
      value: year === CURRENT_YEAR ? formatNumber(CLASSROOM_COUNT) : '—',
      unit: year === CURRENT_YEAR ? 'kelas' : undefined,
      period: `Tahun ${year}`,
      delta: classDelta,
    },
    {
      label: 'Kehadiran bulanan',
      value: latest ? latest.value.toFixed(1) : '—',
      unit: latest ? '%' : undefined,
      period: latest ? `${latest.key} ${year}` : `Tahun ${year}`,
      delta: attendanceDelta,
      spark: attendance.length > 1
        ? { values: attendance.map((row) => row.value), highlightLast: true }
        : undefined,
    },
  ];
}

export function KpiRow({ year }: { year: string }) {
  const cards = buildCards(year);

  return (
    <ul className="grid grid-cols-1 gap-y-7 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-0">
      {cards.map((card) => (
        <li
          key={card.label}
          className={cn(
            'border-t border-line pt-4',
            'lg:border-l lg:pl-6 lg:first:border-l-0 lg:first:pl-0',
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <p className="eyebrow">{card.label}</p>
            {card.spark && (
              <Sparkline
                values={card.spark.values}
                highlightLast={card.spark.highlightLast}
                className="mt-0.5 w-16"
              />
            )}
          </div>

          <p
            className={cn(
              'mt-4 font-condensed text-[clamp(38px,4vw,56px)] leading-[0.9] tracking-[-0.03em] tabular-nums',
              card.value === '—' ? 'font-normal text-muted' : 'font-bold text-ink',
            )}
          >
            {card.value}
            {card.unit && (
              <span
                className={cn(
                  'text-[0.36em] font-medium tracking-normal text-muted',
                  card.unit === '%' ? 'ml-0.5' : 'ml-1.5',
                )}
              >
                {card.unit}
              </span>
            )}
          </p>

          <p className="mt-3 text-[10.5px] uppercase tracking-[0.12em] text-muted">
            {card.period} · Sumber: data demo
          </p>

          <p className="mt-2 flex items-baseline gap-1.5 text-[12.5px] leading-snug text-ink-soft">
            <span aria-hidden="true" className="font-condensed text-[13px] text-gold-ink">
              {deltaArrow(card.delta.direction)}
            </span>
            <span>{card.delta.text}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
