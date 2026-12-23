import { BarChart, type BarDatum } from '@/components/charts/BarChart';
import { ChartFrame } from '@/components/charts/ChartFrame';
import { Donut } from '@/components/charts/Donut';
import { formatNumber, share, sumValues, type ChartColour } from '@/components/charts/chartUtils';
import type { MetricSnapshot } from '@/lib/types';
import { EmptyState } from './EmptyState';
import { LegendList, type LegendItem } from './LegendList';
import { CURRENT_YEAR, DEMO_SOURCE, rowsFor } from './dashboardData';

const GENDER_TONES: Record<string, ChartColour> = {
  Lelaki: 1,
  Perempuan: 2,
};

const RACE_TONES: Record<string, ChartColour> = {
  Melayu: 1,
  Cina: 4,
  India: 5,
  'Lain-lain': 'neutral',
};

const RELIGION_TONES: Record<string, ChartColour> = {
  Islam: 1,
  Buddha: 4,
  Hindu: 5,
  Kristian: 2,
  'Lain-lain': 'neutral',
};

interface Slice extends LegendItem {
  tone: ChartColour;
}

function buildSlices(rows: MetricSnapshot[], tones: Record<string, ChartColour>): Slice[] {
  const total = sumValues(rows);
  return rows.map((row) => ({
    label: row.key,
    value: row.value,
    percent: share(row.value, total),
    tone: tones[row.key] ?? 1,
  }));
}

function largestNote(slices: Slice[]): string {
  const largest = [...slices].sort((a, b) => b.value - a.value)[0];
  if (!largest) return '';
  return `${largest.label} mencatat bahagian terbesar, ${largest.percent.toFixed(1)}%.`;
}

interface DemographicsProps {
  year: string;
  onYearChange: (year: string) => void;
}

export function Demographics({ year, onYearChange }: DemographicsProps) {
  const genderRows = rowsFor(year, 'gender');
  const raceRows = rowsFor(year, 'race');
  const religionRows = rowsFor(year, 'religion');
  const hasData = genderRows.length > 0 && raceRows.length > 0 && religionRows.length > 0;

  const empty = (
    <EmptyState
      hint={`Pecahan demografi hanya tersedia untuk ${CURRENT_YEAR}. Pilih ${CURRENT_YEAR} untuk melihat jantina, kaum dan agama.`}
      actionLabel={`Papar ${CURRENT_YEAR}`}
      onAction={() => onYearChange(CURRENT_YEAR)}
    />
  );

  if (!hasData) {
    return (
      <section aria-labelledby="demografi-title" className="space-y-5">
        <DemographicsHeading year={year} />
        <div className="grid gap-5 lg:grid-cols-3">
          {['Jantina', 'Kaum', 'Agama'].map((title) => (
            <ChartFrame
              key={title}
              headingLevel="h3"
              title={title}
              subtitle={`Pecahan ${title.toLowerCase()} murid, ${year}.`}
              empty={empty}
              source={`Sumber: ${DEMO_SOURCE}.`}
            />
          ))}
        </div>
      </section>
    );
  }

  const gender = buildSlices(genderRows, GENDER_TONES);
  const race = buildSlices(raceRows, RACE_TONES);
  const religion = buildSlices(religionRows, RELIGION_TONES);

  const genderTotal = sumValues(genderRows);
  const raceTotal = sumValues(raceRows);
  const religionTotal = sumValues(religionRows);
  const male = gender.find((item) => item.label === 'Lelaki')?.value ?? 0;
  const female = gender.find((item) => item.label === 'Perempuan')?.value ?? 0;

  const asBarData = (slices: Slice[]): BarDatum[] =>
    slices.map((slice) => ({ label: slice.label, value: slice.value, tone: slice.tone }));

  const genderCsv = {
    filename: `smkkj-jantina-${year}.csv`,
    columns: ['Jantina', 'Bilangan', 'Peratus'],
    rows: gender.map((item) => [item.label, item.value, `${item.percent.toFixed(1)}%`]),
  };

  return (
    <section aria-labelledby="demografi-title" className="space-y-5">
      <DemographicsHeading year={year} />

      <div className="grid gap-5 lg:grid-cols-3">
        <ChartFrame
          headingLevel="h3"
          title="Jantina"
          subtitle={`Pecahan murid mengikut jantina, ${year}.`}
          csv={genderCsv}
          table={{
            caption: `Pecahan jantina murid, ${year}`,
            columns: ['Jantina', 'Bilangan', 'Peratus'],
            rows: gender.map((item) => [item.label, item.value, `${item.percent.toFixed(1)}%`]),
          }}
          source={`Sumber: ${DEMO_SOURCE} · ${year}.`}
        >
          <Donut
            data={gender.map((item) => ({ label: item.label, value: item.value, tone: item.tone }))}
            centerValue={formatNumber(genderTotal)}
            centerLabel="murid"
            ariaLabel={`Donut jantina: ${formatNumber(male)} lelaki dan ${formatNumber(female)} perempuan daripada ${formatNumber(genderTotal)} murid.`}
          />
          <LegendList items={gender} className="mt-5" />
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Nisbah lelaki : perempuan = {female > 0 ? (male / female).toFixed(2) : '—'} : 1.
          </p>
        </ChartFrame>

        <ChartFrame
          headingLevel="h3"
          title="Kaum"
          subtitle={`Pecahan murid mengikut kaum, ${year}.`}
          csv={{
            filename: `smkkj-kaum-${year}.csv`,
            columns: ['Kaum', 'Bilangan', 'Peratus'],
            rows: race.map((item) => [item.label, item.value, `${item.percent.toFixed(1)}%`]),
          }}
          table={{
            caption: `Pecahan kaum murid, ${year}`,
            columns: ['Kaum', 'Bilangan', 'Peratus'],
            rows: race.map((item) => [item.label, item.value, `${item.percent.toFixed(1)}%`]),
          }}
          source={`Sumber: ${DEMO_SOURCE} · ${year}.`}
        >
          <BarChart
            orientation="horizontal"
            data={asBarData(race)}
            ariaLabel={`Carta bar kaum: ${race
              .map((item) => `${item.label} ${formatNumber(item.value)} murid (${item.percent.toFixed(1)}%)`)
              .join(', ')}.`}
          />
          <LegendList items={race} className="mt-4" />
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            {largestNote(race)} Jumlah {formatNumber(raceTotal)} murid.
          </p>
        </ChartFrame>

        <ChartFrame
          headingLevel="h3"
          title="Agama"
          subtitle={`Pecahan murid mengikut agama, ${year}.`}
          csv={{
            filename: `smkkj-agama-${year}.csv`,
            columns: ['Agama', 'Bilangan', 'Peratus'],
            rows: religion.map((item) => [item.label, item.value, `${item.percent.toFixed(1)}%`]),
          }}
          table={{
            caption: `Pecahan agama murid, ${year}`,
            columns: ['Agama', 'Bilangan', 'Peratus'],
            rows: religion.map((item) => [item.label, item.value, `${item.percent.toFixed(1)}%`]),
          }}
          source={`Sumber: ${DEMO_SOURCE} · ${year}.`}
        >
          <BarChart
            orientation="horizontal"
            data={asBarData(religion)}
            ariaLabel={`Carta bar agama: ${religion
              .map((item) => `${item.label} ${formatNumber(item.value)} murid (${item.percent.toFixed(1)}%)`)
              .join(', ')}.`}
          />
          <LegendList items={religion} className="mt-4" />
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            {largestNote(religion)} Jumlah {formatNumber(religionTotal)} murid.
          </p>
        </ChartFrame>
      </div>
    </section>
  );
}

function DemographicsHeading({ year }: { year: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-line pb-4">
      <div className="flex items-baseline gap-4">
        <p className="eyebrow">02</p>
        <h2 id="demografi-title" className="font-display text-[clamp(26px,3vw,38px)] leading-none text-ink">
          Demografi
        </h2>
      </div>
      <p className="text-[11px] uppercase tracking-[0.12em] text-muted">
        Pecahan agregat · {year} · Data demo
      </p>
    </div>
  );
}
