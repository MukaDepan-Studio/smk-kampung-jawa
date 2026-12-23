import { useEffect, useState } from 'react';
import type { DerivedStats, EngineQuery, LoadSummary, QueryResult } from '@/core/types';
import { describeRules } from '@/core/queryText';
import { CopyIcon, DownloadIcon, FileIcon, LockIcon } from './Icons';
import { formatCount, formatMs } from './labels';

interface ResultsPanelProps {
  summary: LoadSummary;
  result: QueryResult;
  derived: DerivedStats;
  query: EngineQuery;
  onGroupBy: (index: number) => void;
  onExportSummary: () => void;
  onExportRows: () => void;
  onCopy: () => void;
  copied: boolean;
}

const VISIBLE_GROUPS = 10;

export function ResultsPanel({
  summary,
  result,
  derived,
  query,
  onGroupBy,
  onExportSummary,
  onExportRows,
  onCopy,
  copied,
}: ResultsPanelProps) {
  const [showAll, setShowAll] = useState(false);
  const [animated, setAnimated] = useState(false);
  const columns = summary.columns;
  const sourceColumns = columns.filter((column) => !column.derived && !column.sensitive);
  const derivedColumns = columns.filter((column) => column.derived);
  const sensitive = columns.map((column) => column.sensitive);

  const hasGuardians = columns.some((column) => column.role === 'guardianIc1' || column.role === 'guardianIc2');
  const hasIncome = columns.some((column) => column.role === 'incomeGroup');
  const hasGenderCheck = columns.some((column) => column.role === 'ic') && columns.some((column) => column.role === 'gender');

  const groups = showAll ? result.groups : result.groups.slice(0, VISIBLE_GROUPS);
  const hiddenGroups = result.groups.length - groups.length;
  const maxCount = result.groups.reduce((max, group) => Math.max(max, group.count), 1);
  const animationKey = `${result.matched}-${result.groupByLabel}-${query.rules.length}`;

  useEffect(() => {
    setAnimated(false);
    const frame = requestAnimationFrame(() => setAnimated(true));
    return () => cancelAnimationFrame(frame);
  }, [animationKey]);

  useEffect(() => {
    setShowAll(false);
  }, [query.groupBy, query.rules.length]);

  return (
    <section aria-labelledby="results-heading" className="min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
        <div className="max-w-2xl">
          <p className="eyebrow text-ink-soft">Ringkasan</p>
          <h2 id="results-heading" className="mt-2 font-display text-2xl leading-snug text-ink sm:text-3xl">
            {describeRules(query.rules, columns, query.conjunction)}
          </h2>
          <p className="mt-2 text-sm text-ink-soft">
            {formatCount(result.matched)} daripada {formatCount(result.total)} baris
            <span className="mx-2 text-line-strong" aria-hidden="true">
              /
            </span>
            {result.percent.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 divide-y divide-line rounded-media border border-line bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <Kpi label="Baris dipadankan" value={formatCount(result.matched)} detail={`daripada ${formatCount(result.total)} baris`} />
        <Kpi label="Peratus daripada fail" value={`${result.percent.toFixed(1)}%`} detail="bahagian daripada jumlah" />
        <Kpi label="Nilai unik" value={formatCount(result.distinct)} detail={`dalam ${result.groupByLabel}`} />
      </div>

      {(hasGuardians || hasIncome || hasGenderCheck) && (
        <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 border-y border-line py-3.5 sm:grid-cols-4">
          {hasGuardians && <MiniStat label="Penjaga unik" value={formatCount(derived.uniqueGuardians)} />}
          {hasGuardians && (
            <MiniStat label="Tanpa IC penjaga" value={formatCount(derived.studentsWithoutGuardianIc)} />
          )}
          {hasIncome && <MiniStat label="Pendapatan tidak diketahui" value={formatCount(derived.incomeUnknown)} />}
          {hasGenderCheck && (
            <MiniStat
              label="IC ≠ jantina"
              value={formatCount(derived.icGenderMismatch)}
              warn={derived.icGenderMismatch > 0}
            />
          )}
        </div>
      )}

      <div className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-ink-soft">Kumpulan</p>
            <h3 className="mt-1 font-display text-2xl leading-tight text-ink">Mengikut {result.groupByLabel}</h3>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="group-by" className="text-xs text-muted">
              Kumpulkan ikut
            </label>
            <select
              id="group-by"
              value={query.groupBy}
              onChange={(event) => onGroupBy(Number(event.target.value))}
              className="max-w-[200px] rounded-input border border-line bg-surface px-2 py-1.5 text-sm text-ink"
            >
              <optgroup label="Lajur fail">
                {sourceColumns.map((column) => (
                  <option key={column.index} value={column.index}>
                    {column.label}
                  </option>
                ))}
              </optgroup>
              {derivedColumns.length > 0 && (
                <optgroup label="Medan terbitan">
                  {derivedColumns.map((column) => (
                    <option key={column.index} value={column.index}>
                      {column.label}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>
        </div>

        {result.groups.length === 0 ? (
          <div className="mt-4 rounded-media border border-dashed border-line-strong px-6 py-10 text-center">
            <p className="font-display text-xl text-ink">Tiada baris sepadan.</p>
            <p className="mt-2 text-sm text-ink-soft">Longgarkan syarat penapis atau set semula.</p>
          </div>
        ) : (
          <>
            <table className="mt-4 w-full table-fixed border-collapse text-sm">
              <caption className="sr-only">
                Kiraan baris mengikut {result.groupByLabel}, dengan bilangan dan peratus.
              </caption>
              <thead>
                <tr className="border-b border-line text-left">
                  <th scope="col" className="eyebrow w-[34%] pb-2 font-semibold text-muted">
                    Nilai
                  </th>
                  <th scope="col" className="w-[42%] pb-2">
                    <span className="sr-only">Taburan</span>
                  </th>
                  <th scope="col" className="eyebrow w-[24%] pb-2 text-right font-semibold text-muted">
                    Bilangan
                  </th>
                </tr>
              </thead>
              <tbody>
                {groups.map((group, index) => {
                  const ratio = group.count / maxCount;
                  return (
                    <tr key={`${group.label}-${index}`} className="border-b border-line/70 last:border-b-0">
                      <th scope="row" className="max-w-0 truncate py-2.5 pr-3 text-left text-sm font-normal text-ink" title={group.label}>
                        {group.label}
                      </th>
                      <td className="py-2.5 pr-4">
                        <div className="relative h-2 w-full overflow-hidden rounded-full bg-canvas-warm">
                          <div
                            className={[
                              'h-full w-full origin-left rounded-full',
                              index === 0 ? 'bg-gold' : 'bg-brand/70',
                              'transition-transform duration-500 ease-[cubic-bezier(0.215,0.61,0.355,1)]',
                            ].join(' ')}
                            style={{ transform: `scaleX(${animated ? ratio : 0})` }}
                          />
                        </div>
                      </td>
                      <td className="whitespace-nowrap py-2.5 text-right text-sm tabular-nums text-ink">
                        {formatCount(group.count)}
                        <span className="ml-2 text-xs text-muted">{group.percent.toFixed(1)}%</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {hiddenGroups > 0 && (
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="mt-3 text-xs font-medium text-brand underline decoration-brand/30 underline-offset-4 hover:text-brand-deep"
              >
                Tunjuk semua {result.groups.length} kumpulan
              </button>
            )}
            {showAll && result.groups.length > VISIBLE_GROUPS && (
              <button
                type="button"
                onClick={() => setShowAll(false)}
                className="mt-3 text-xs font-medium text-muted underline decoration-line-strong underline-offset-4 hover:text-ink"
              >
                Tunjuk 10 teratas sahaja
              </button>
            )}
            {result.groupsTruncated && (
              <p className="mt-2 text-[11px] text-muted">
                Kumpulan melebihi 100 nilai. Senarai dipotong; “Lain-lain” mengumpulkan selebihnya.
              </p>
            )}
          </>
        )}
      </div>

      <div className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-ink-soft">Pratonton baris</p>
            <h3 className="mt-1 font-display text-2xl leading-tight text-ink">
              {formatCount(result.preview.shown)} baris pertama
            </h3>
          </div>
          <p className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] text-ink-soft">
            <LockIcon className="size-3.5 text-brand" />
            IC, telefon, alamat, bank dan OKU disembunyikan
          </p>
        </div>

        {result.preview.rows.length === 0 ? (
          <p className="mt-4 rounded-media border border-dashed border-line-strong px-6 py-8 text-center text-sm text-ink-soft">
            Tiada baris untuk dipaparkan.
          </p>
        ) : (
          <div className="mt-4 max-h-[560px] overflow-auto rounded-media border border-line">
            <table className="w-max min-w-full border-collapse text-left text-xs">
              <caption className="sr-only">
                Pratonton {result.preview.shown} baris pertama. Medan sensitif bertopeng.
              </caption>
              <thead className="sticky top-0 z-10 bg-canvas-warm">
                <tr>
                  {result.preview.columns.map((label, index) => (
                    <th
                      key={`${label}-${index}`}
                      scope="col"
                      className="whitespace-nowrap border-b border-line px-3 py-2 font-condensed text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-soft"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {label}
                        {sensitive[index] && <LockIcon className="size-3 text-muted" />}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.preview.rows.map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-b border-line/60 last:border-b-0 hover:bg-canvas-warm/50">
                    {row.map((cell, cellIndex) => (
                      <td
                        key={cellIndex}
                        className={[
                          'max-w-[220px] truncate whitespace-nowrap px-3 py-1.5',
                          sensitive[cellIndex] ? 'text-muted' : 'text-ink',
                        ].join(' ')}
                        title={cell || undefined}
                      >
                        {cell || <span className="text-line-strong">—</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {result.matched > result.preview.shown && (
          <p className="mt-2 text-[11px] text-muted">
            Menunjukkan {result.preview.shown} daripada {formatCount(result.matched)} baris sepadan. Eksport
            baris penuh di bawah.
          </p>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <button
          type="button"
          data-testid="export-summary"
          onClick={onExportSummary}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-gold-soft transition-transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]"
        >
          <DownloadIcon className="size-4" />
          Muat turun ringkasan CSV
        </button>
        <button
          type="button"
          data-testid="export-rows"
          onClick={onExportRows}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink-soft"
        >
          <FileIcon className="size-4" />
          Eksport baris…
        </button>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
        >
          <CopyIcon className="size-4" />
          {copied ? 'Disalin' : 'Salin ringkasan'}
        </button>
        <p className="text-xs text-muted sm:ml-auto">
          Ringkasan mengandungi kiraan sahaja — tiada nama atau IC.
        </p>
      </div>

      <p
        className="mt-3 text-[11px] tabular-nums text-muted"
        data-testid="filter-timing"
        data-filter-ms={result.filterMs.toFixed(2)}
      >
        Tapisan {formatMs(result.filterMs)} · {formatCount(result.matched)} baris · ambang DOSM{' '}
        {query.thresholds.year}
      </p>
    </section>
  );
}

function Kpi({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="p-5">
      <p className="eyebrow text-ink-soft">{label}</p>
      <p className="mt-2 font-condensed text-[40px] font-bold leading-none tracking-[-0.03em] tabular-nums text-ink">{value}</p>
      <p className="mt-2 text-xs text-muted">{detail}</p>
    </div>
  );
}

function MiniStat({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div>
      <p className="text-[11px] text-muted">{label}</p>
      <p className={`mt-0.5 text-lg tabular-nums ${warn ? 'text-red' : 'text-ink'}`}>{value}</p>
    </div>
  );
}
