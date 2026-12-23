import { ChartFrame } from '@/components/charts/ChartFrame';
import { Donut } from '@/components/charts/Donut';
import { formatNumber, share, sumValues, toneVar, type ChartColour } from '@/components/charts/chartUtils';
import type { MetricSnapshot } from '@/lib/types';
import { EmptyState } from './EmptyState';
import { CURRENT_YEAR, DEMO_SOURCE, rowsFor, schoolValue } from './dashboardData';

const TEACHER_TONES: Record<string, ChartColour> = {
  'Guru lelaki': 1,
  'Guru perempuan': 2,
};

interface TeachersProps {
  year: string;
  onYearChange: (year: string) => void;
}

function teacherRows(year: string): MetricSnapshot[] {
  return rowsFor(year, 'teacher').filter((row) => row.key !== 'Jumlah guru');
}

export function Teachers({ year, onYearChange }: TeachersProps) {
  const allRows = rowsFor(year, 'teacher');
  const totalRow = allRows.find((row) => row.key === 'Jumlah guru');
  const splits = teacherRows(year);
  const total = totalRow?.value ?? sumValues(splits);
  const students = schoolValue(year);

  const empty = (
    <EmptyState
      hint={`Data guru hanya tersedia untuk ${CURRENT_YEAR}. Pilih ${CURRENT_YEAR} untuk melihat jumlah dan pecahan jantina guru.`}
      actionLabel={`Papar ${CURRENT_YEAR}`}
      onAction={() => onYearChange(CURRENT_YEAR)}
    />
  );

  if (!totalRow || splits.length === 0) {
    return (
      <ChartFrame
        index="03"
        title="Guru"
        subtitle={`Jumlah dan pecahan jantina guru, ${year}.`}
        empty={empty}
        source={`Sumber: ${DEMO_SOURCE}.`}
      />
    );
  }

  const tableRows: Array<{ label: string; value: number; percent: number; tone?: ChartColour }> = [
    ...splits.map((row) => ({
      label: row.key,
      value: row.value,
      percent: share(row.value, total),
      tone: TEACHER_TONES[row.key],
    })),
    { label: 'Jumlah guru', value: total, percent: 100 },
  ];

  return (
    <ChartFrame
      index="03"
      title="Guru"
      subtitle={`Jumlah dan pecahan jantina guru, ${year}.`}
      csv={{
        filename: `smkkj-guru-${year}.csv`,
        columns: ['Kategori', 'Bilangan', 'Peratus'],
        rows: tableRows.map((row) => [row.label, row.value, `${row.percent.toFixed(1)}%`]),
      }}
      table={{
        caption: `Jumlah dan pecahan jantina guru, ${year}`,
        columns: ['Kategori', 'Bilangan', 'Peratus'],
        rows: tableRows.map((row) => [row.label, row.value, `${row.percent.toFixed(1)}%`]),
      }}
      source={`Sumber: ${DEMO_SOURCE} · ${year}. Pecahan mengikut opsyen mengajar belum diterbitkan.`}
    >
      <div className="grid gap-6 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)] md:items-center md:gap-8">
        <div>
          <Donut
            data={splits.map((row) => ({
              label: row.key,
              value: row.value,
              tone: TEACHER_TONES[row.key] ?? 1,
            }))}
            centerValue={formatNumber(total)}
            centerLabel="guru"
            ariaLabel={`Donut jantina guru: ${splits
              .map((row) => `${row.key} ${formatNumber(row.value)}`)
              .join(', ')} daripada ${formatNumber(total)} guru.`}
          />
          <p className="mt-2 text-center text-[10.5px] uppercase tracking-[0.12em] text-muted">
            {year} · Data demo
          </p>
        </div>

        <div>
          <table className="w-full text-[13px]">
            <caption className="sr-only">Jumlah dan pecahan jantina guru, {year}</caption>
            <thead>
              <tr className="border-b border-line text-left">
                <th scope="col" className="pb-2 font-ui text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">
                  Kategori
                </th>
                <th scope="col" className="pb-2 text-right font-ui text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">
                  Bilangan
                </th>
                <th scope="col" className="pb-2 text-right font-ui text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">
                  Peratus
                </th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row) => (
                <tr key={row.label} className="border-b border-line last:border-b-0">
                  <th scope="row" className="py-2.5 text-left font-normal text-ink">
                    <span className="inline-flex items-center gap-2">
                      {row.tone && (
                        <span
                          aria-hidden="true"
                          className="size-2.5 rounded-full"
                          style={{ backgroundColor: toneVar(row.tone) }}
                        />
                      )}
                      {row.label}
                    </span>
                  </th>
                  <td className="py-2.5 text-right font-medium tabular-nums text-ink">
                    {formatNumber(row.value)}
                  </td>
                  <td className="py-2.5 text-right tabular-nums text-muted">
                    {row.percent.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {students !== null && (
            <p className="mt-4 text-[11px] leading-relaxed text-muted">
              Nisbah keseluruhan {formatNumber(students)} murid kepada {formatNumber(total)} guru
              ialah 1 : {Math.round(students / total)}.
            </p>
          )}
        </div>
      </div>
    </ChartFrame>
  );
}
