import { cn } from '@/lib/utils';
import { formatNumber, toneVar, type ChartColour } from '@/components/charts/chartUtils';

export interface LegendItem {
  label: string;
  value: number;
  percent: number;
  tone: ChartColour;
}

interface LegendListProps {
  items: LegendItem[];
  className?: string;
}

/** Counts, percentages and a colour key — the visible legend for bar/donut charts. */
export function LegendList({ items, className }: LegendListProps) {
  return (
    <ul className={cn('divide-y divide-line border-t border-line', className)}>
      {items.map((item) => (
        <li key={item.label} className="flex items-center justify-between gap-3 py-2.5">
          <span className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: toneVar(item.tone) }}
            />
            <span className="truncate text-[13px] text-ink">{item.label}</span>
          </span>
          <span className="shrink-0 text-right text-[13px] font-medium tabular-nums text-ink">
            {formatNumber(item.value)}
            <span className="ml-2 font-normal text-ink-soft">{item.percent.toFixed(1)}%</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
