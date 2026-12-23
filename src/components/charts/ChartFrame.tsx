import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { downloadCsv, type TableSpec } from './chartUtils';

interface ChartFrameProps {
  title: string;
  subtitle?: string;
  index?: string;
  headingLevel?: 'h2' | 'h3';
  actions?: ReactNode;
  csv?: {
    filename: string;
    columns: string[];
    rows: TableSpec['rows'];
  } | null;
  table?: TableSpec | null;
  empty?: ReactNode;
  source?: string;
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
}

function DownloadButton({
  title,
  csv,
}: {
  title: string;
  csv: NonNullable<ChartFrameProps['csv']>;
}) {
  return (
    <button
      type="button"
      onClick={() => downloadCsv(csv.filename, csv.columns, csv.rows)}
      aria-label={`Muat turun CSV — ${title}`}
      className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-condensed text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft transition-colors duration-300 hover:border-gold hover:text-ink"
    >
      <span aria-hidden="true" className="text-[12px] leading-none">
        ↓
      </span>
      Muat turun CSV
    </button>
  );
}

/**
 * Shared frame for every chart: title, controls, the SVG, the source line,
 * a screen-reader table and the client-side CSV action.
 */
export function ChartFrame({
  title,
  subtitle,
  index,
  headingLevel = 'h2',
  actions,
  csv,
  table,
  empty,
  source,
  footer,
  children,
  className,
  bodyClassName,
}: ChartFrameProps) {
  const id = useId();
  const headingId = `${id}-title`;
  const Heading = headingLevel;
  const isEmpty = empty !== undefined && empty !== null;

  return (
    <section
      aria-labelledby={headingId}
      className={cn('flex h-full flex-col rounded-media border border-line bg-surface', className)}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 md:px-6 md:pt-6">
        <div className="min-w-0">
          {index && <p className="eyebrow">{index}</p>}
          <Heading
            id={headingId}
            className="mt-1.5 font-display text-[22px] leading-tight text-ink"
          >
            {title}
          </Heading>
          {subtitle && <p className="mt-1 text-[13px] leading-snug text-ink-soft">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          {!isEmpty && csv && <DownloadButton title={title} csv={csv} />}
        </div>
      </div>

      <div className={cn('flex-1 px-5 pb-5 pt-6 md:px-6 md:pb-6', bodyClassName)}>
        {isEmpty ? empty : children}
      </div>

      {(source || footer) && (
        <div className="mt-auto border-t border-line px-5 py-3 md:px-6">
          {source && <p className="text-[11px] leading-relaxed text-muted">{source}</p>}
          {footer}
        </div>
      )}

      {!isEmpty && table && (
        <table className="sr-only">
          <caption>{table.caption}</caption>
          <thead>
            <tr>
              {table.columns.map((column, index) => (
                <th key={`${column}-${index}`} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
