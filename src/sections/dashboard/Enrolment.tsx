import { useState } from 'react';
import { BarChart } from '@/components/charts/BarChart';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { LineChart } from '@/components/charts/LineChart';
import { formatNumber, share, sumValues } from '@/components/charts/chartUtils';
import { cn } from '@/lib/utils';
import { EmptyState } from './EmptyState';
import {
  CURRENT_YEAR,
  DEMO_SOURCE,
  changeFromPrevious,
  rowsFor,
  schoolSeries,
  schoolValue,
} from './dashboardData';

type EnrolmentScope = 'year' | 'form';

interface EnrolmentProps {
  year: string;
  onYearChange: (year: string) => void;
}

function ScopeToggle({
  scope,
  onChange,
}: {
  scope: EnrolmentScope;
  onChange: (scope: EnrolmentScope) => void;
}) {
  const options: Array<{ id: EnrolmentScope; label: string }> = [
    { id: 'year', label: 'Mengikut tahun' },
    { id: 'form', label: 'Mengikut tingkatan' },
  ];

  return (
    <div
      role="group"
      aria-label="Paparan enrolmen"
      className="inline-flex rounded-full border border-line p-0.5"
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={scope === option.id}
          onClick={() => onChange(option.id)}
          className={cn(
            'rounded-full px-2.5 py-1 font-condensed text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors duration-300',
            scope === option.id
              ? 'bg-gold text-brand-deep'
              : 'text-ink-soft hover:bg-canvas-warm hover:text-ink',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Enrolment({ year, onYearChange }: EnrolmentProps) {
  const [scope, setScope] = useState<EnrolmentScope>('year');

  const series = schoolSeries();
  const currentValue = schoolValue(year);
  const currentIndex = series.findIndex((point) => point.label === year);
  const change = changeFromPrevious(year);
  const totalStudents = series[series.length - 1]?.value ?? 0;

  const formRows = rowsFor(CURRENT_YEAR, 'form');
  const formTotal = sumValues(formRows);
  const largestForm = [...formRows].sort((a, b) => b.value - a.value)[0];
  const hasFormData = year === CURRENT_YEAR && formRows.length > 0;

  const empty = (
    <EmptyState
      hint={`Pecahan mengikut tingkatan hanya tersedia untuk ${CURRENT_YEAR}. Pilih ${CURRENT_YEAR} untuk melihat pecahan lima tingkatan.`}
      actionLabel={`Papar ${CURRENT_YEAR}`}
      onAction={() => onYearChange(CURRENT_YEAR)}
    />
  );

  const isFormView = scope === 'form';

  const csv = isFormView
    ? {
        filename: `smkkj-enrolmen-tingkatan-${CURRENT_YEAR}.csv`,
        columns: ['Tingkatan', 'Jumlah murid', 'Peratus'],
        rows: formRows.map((row) => [
          row.key,
          row.value,
          `${share(row.value, formTotal).toFixed(1)}%`,
        ]),
      }
    : {
        filename: 'smkkj-enrolmen-mengikut-tahun.csv',
        columns: ['Tahun', 'Jumlah murid'],
        rows: series.map((point) => [point.label, point.value]),
      };

  const table = isFormView
    ? {
        caption: `Enrolmen mengikut tingkatan, ${CURRENT_YEAR}`,
        columns: ['Tingkatan', 'Jumlah murid', 'Peratus'],
        rows: formRows.map((row) => [
          row.key,
          row.value,
          `${share(row.value, formTotal).toFixed(1)}%`,
        ]),
      }
    : {
        caption: 'Enrolmen mengikut tahun, 2022 hingga 2026',
        columns: ['Tahun', 'Jumlah murid'],
        rows: series.map((point) => [point.label, point.value]),
      };

  return (
    <ChartFrame
      index="01"
      title="Enrolmen"
      subtitle={
        isFormView
          ? `Pecahan murid mengikut tingkatan, ${CURRENT_YEAR}.`
          : 'Jumlah murid mengikut tahun, 2022 hingga 2026.'
      }
      actions={<ScopeToggle scope={scope} onChange={setScope} />}
      csv={isFormView && !hasFormData ? null : csv}
      table={isFormView && !hasFormData ? null : table}
      empty={isFormView && !hasFormData ? empty : undefined}
      source={
        isFormView
          ? `Sumber: ${DEMO_SOURCE}. Pecahan tingkatan bagi ${CURRENT_YEAR}.`
          : `Sumber: ${DEMO_SOURCE}. Tiada unjuran enrolmen diterbitkan.`
      }
    >
      {isFormView ? (
        <>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-condensed text-[40px] font-bold leading-none tracking-[-0.03em] tabular-nums text-ink">
                {formatNumber(formTotal)}{' '}
                <span className="text-[0.4em] font-medium tracking-normal text-muted">murid</span>
              </p>
              <p className="mt-2 text-[10.5px] uppercase tracking-[0.12em] text-muted">
                {formRows.length} tingkatan · {CURRENT_YEAR} · Data demo
              </p>
            </div>
            <p className="text-[12.5px] leading-snug text-ink-soft">
              Tingkatan terbesar: {largestForm?.key ?? '—'}
            </p>
          </div>

          <BarChart
            data={formRows.map((row) => ({
              label: row.key.replace('Tingkatan ', 'T'),
              value: row.value,
              tone: 2,
            }))}
            domain={[0, 480]}
            ticks={[0, 120, 240, 360, 480]}
            ariaLabel={`Carta bar enrolmen mengikut tingkatan bagi ${CURRENT_YEAR}: lima tingkatan antara 346 hingga 402 murid.`}
          />

          <p className="mt-4 border-t border-line pt-3 text-[11px] leading-relaxed text-muted">
            T1–T5 ialah Tingkatan 1 hingga Tingkatan 5. Jumlah keseluruhan {formatNumber(formTotal)}{' '}
            murid pada {CURRENT_YEAR}.
          </p>
        </>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-condensed text-[44px] font-bold leading-none tracking-[-0.03em] tabular-nums text-ink">
                {currentValue !== null ? formatNumber(currentValue) : '—'}{' '}
                <span className="text-[0.4em] font-medium tracking-normal text-muted">murid</span>
              </p>
              <p className="mt-2 text-[10.5px] uppercase tracking-[0.12em] text-muted">
                Tahun {year} · Data demo
              </p>
            </div>
            {change && (
              <p className="text-[12.5px] leading-snug text-ink-soft">
                <span aria-hidden="true" className="mr-1.5 font-condensed text-gold-ink">
                  {change.difference > 0 ? '↑' : change.difference < 0 ? '↓' : '·'}
                </span>
                {change.difference > 0 ? 'Naik' : change.difference < 0 ? 'Turun' : 'Sama'}{' '}
                {formatNumber(Math.abs(change.difference))} ({Math.abs(change.percent).toFixed(1)}%)
                berbanding {change.previousYear}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-5 text-[11px] text-muted">
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-0.5 w-5 rounded-full"
                style={{ backgroundColor: 'var(--chart-1)' }}
              />
              Sejarah
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-0.5 w-5 rounded-full"
                style={{ backgroundColor: 'var(--gold)' }}
              />
              Tahun dipilih
            </span>
            <span className="text-muted">Data terkini: {formatNumber(totalStudents)} murid (2026)</span>
          </div>

          <LineChart
            className="mt-4"
            series={[
              {
                id: 'enrolment',
                points: series,
                tone: 1,
                area: true,
              },
            ]}
            domain={[1850, 2000]}
            ticks={[1850, 1900, 1950, 2000]}
            highlightIndex={currentIndex >= 0 ? currentIndex : undefined}
            ariaLabel={`Carta garis enrolmen 2022 hingga 2026: 1,980, 1,940, 1,912, 1,895 dan 1,876 murid. Tahun dipilih ${year}.`}
          />
        </>
      )}
    </ChartFrame>
  );
}
