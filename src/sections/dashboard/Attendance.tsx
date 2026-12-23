import { BarChart } from '@/components/charts/BarChart';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { sumValues } from '@/components/charts/chartUtils';
import { EmptyState } from './EmptyState';
import {
  ATTENDANCE_TARGET,
  CURRENT_YEAR,
  DEMO_SOURCE,
  attendanceRows,
} from './dashboardData';

interface AttendanceProps {
  year: string;
  onYearChange: (year: string) => void;
}

function formatValue(value: number): string {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1);
}

export function Attendance({ year, onYearChange }: AttendanceProps) {
  const rows = attendanceRows(year);
  const latest = rows[rows.length - 1];
  const average = rows.length > 0 ? sumValues(rows) / rows.length : 0;
  const best = [...rows].sort((a, b) => b.value - a.value)[0];

  const empty = (
    <EmptyState
      hint={`Rekod kehadiran bulanan hanya tersedia untuk ${CURRENT_YEAR}. Pilih ${CURRENT_YEAR} untuk melihat sebelas bulan data.`}
      actionLabel={`Papar ${CURRENT_YEAR}`}
      onAction={() => onYearChange(CURRENT_YEAR)}
    />
  );

  if (rows.length === 0 || !latest) {
    return (
      <ChartFrame
        index="04"
        title="Kehadiran"
        subtitle={`Peratus kehadiran bulanan, ${year}.`}
        empty={empty}
        source={`Sumber: ${DEMO_SOURCE}.`}
      />
    );
  }

  const belowTarget = rows.filter((row) => row.value < ATTENDANCE_TARGET).length;

  return (
    <ChartFrame
      index="04"
      title="Kehadiran"
      subtitle={`Peratus kehadiran murid mengikut bulan, ${year}. Garis putus-putus ialah sasaran ${ATTENDANCE_TARGET}%.`}
      csv={{
        filename: `smkkj-kehadiran-${year}.csv`,
        columns: ['Bulan', 'Kehadiran (%)'],
        rows: rows.map((row) => [row.key, row.value]),
      }}
      table={{
        caption: `Peratus kehadiran murid mengikut bulan, ${year}`,
        columns: ['Bulan', 'Kehadiran (%)'],
        rows: rows.map((row) => [row.key, row.value]),
      }}
      source={`Sumber: ${DEMO_SOURCE} · ${year}. Paksi menegak bermula pada 90%.`}
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-condensed text-[44px] font-bold leading-none tracking-[-0.03em] tabular-nums text-ink">
            {latest.value.toFixed(1)}
            <span className="ml-0.5 text-[0.4em] font-medium tracking-normal text-muted">%</span>
          </p>
          <p className="mt-2 text-[10.5px] uppercase tracking-[0.12em] text-muted">
            {latest.key} {year} · Data demo
          </p>
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-2 text-[12px]">
          <div>
            <dt className="text-[10.5px] uppercase tracking-[0.12em] text-muted">
              Purata {rows.length} bulan
            </dt>
            <dd className="mt-0.5 font-condensed text-[22px] font-bold tabular-nums leading-none text-ink">
              {average.toFixed(1)}%
            </dd>
          </div>
          <div>
            <dt className="text-[10.5px] uppercase tracking-[0.12em] text-muted">Bulan terbaik</dt>
            <dd className="mt-0.5 font-condensed text-[22px] font-bold tabular-nums leading-none text-ink">
              {best?.key} {best ? best.value.toFixed(1) : '—'}%
            </dd>
          </div>
          <div>
            <dt className="text-[10.5px] uppercase tracking-[0.12em] text-muted">
              Bawah sasaran
            </dt>
            <dd className="mt-0.5 font-condensed text-[22px] font-bold tabular-nums leading-none text-ink">
              {belowTarget} bulan
            </dd>
          </div>
        </dl>
      </div>

      <BarChart
        data={rows.map((row, index) => ({
          label: row.key,
          value: row.value,
          highlight: index === rows.length - 1,
        }))}
        domain={[90, 100]}
        ticks={[90, 92, 94, 96, 98, 100]}
        target={{ value: ATTENDANCE_TARGET, label: `Sasaran ${ATTENDANCE_TARGET}%` }}
        valueFormat={formatValue}
        ariaLabel={`Carta bar kehadiran bulanan ${year}: ${rows
          .map((row) => `${row.key} ${row.value.toFixed(1)}%`)
          .join(', ')}. Sasaran ${ATTENDANCE_TARGET}%.`}
      />

      <p className="mt-4 border-t border-line pt-3 text-[11px] leading-relaxed text-muted">
        {belowTarget} daripada {rows.length} bulan berada di bawah sasaran {ATTENDANCE_TARGET}%.
        Angka dibundarkan kepada satu titik perpuluhan.
      </p>
    </ChartFrame>
  );
}
