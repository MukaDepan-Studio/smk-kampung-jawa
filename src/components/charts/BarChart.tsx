import { useRef } from 'react';
import { cn } from '@/lib/utils';
import {
  formatNumber,
  toneVar,
  useChartDrawIn,
  useChartWidth,
  type ChartColour,
} from './chartUtils';

export interface BarDatum {
  label: string;
  value: number;
  tone?: ChartColour;
  highlight?: boolean;
}

interface BarChartProps {
  data: BarDatum[];
  ariaLabel: string;
  orientation?: 'vertical' | 'horizontal';
  domain?: [number, number];
  ticks?: number[];
  target?: { value: number; label: string };
  valueFormat?: (value: number) => string;
  height?: number;
  className?: string;
}

export function BarChart({
  data,
  ariaLabel,
  orientation = 'vertical',
  domain,
  ticks = [],
  target,
  valueFormat = formatNumber,
  height,
  className,
}: BarChartProps) {
  const { ref, width } = useChartWidth(680);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const compact = width < 520;
  const animationKey = `${orientation}:${data.map((item) => `${item.label}=${item.value}`).join('|')}`;

  useChartDrawIn(svgRef, animationKey);

  if (orientation === 'horizontal') {
    const rowHeight = compact ? 32 : 38;
    const h = height ?? data.length * rowHeight + 8;
    const labelWidth = compact ? 92 : 128;
    const rightPad = compact ? 12 : 20;
    const barMax = Math.max(1, width - labelWidth - rightPad);
    const peak = Math.max(1, ...data.map((item) => item.value));
    const barHeight = compact ? 11 : 14;

    return (
      <div ref={ref} className={cn('w-full', className)}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${h}`}
          preserveAspectRatio="xMidYMid meet"
          className="block h-auto w-full"
          role="img"
          aria-label={ariaLabel}
        >
          {data.map((item, index) => {
            const rowTop = index * rowHeight;
            const barLength = Math.max(2, (item.value / peak) * barMax);
            const barY = rowTop + (rowHeight - barHeight) / 2;
            return (
              <g key={item.label}>
                <text
                  x={0}
                  y={rowTop + rowHeight / 2}
                  dominantBaseline="middle"
                  fontSize={compact ? 10.5 : 11.5}
                  fill="var(--ink)"
                >
                  {item.label}
                </text>
                <rect
                  x={labelWidth}
                  y={barY}
                  width={barLength}
                  height={barHeight}
                  rx={2}
                  fill={item.highlight ? 'var(--gold)' : toneVar(item.tone ?? 1)}
                  data-bar="h"
                />
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  const h = height ?? (compact ? 252 : 300);
  const pad = {
    top: 28,
    right: compact ? 16 : 24,
    bottom: 34,
    left: compact ? 38 : 48,
  };
  const plotW = Math.max(10, width - pad.left - pad.right);
  const plotH = Math.max(10, h - pad.top - pad.bottom);
  const [min, max] = domain ?? [0, Math.max(1, ...data.map((item) => item.value)) * 1.1];
  const span = max - min || 1;
  const y = (value: number) => pad.top + (1 - (value - min) / span) * plotH;
  const slot = plotW / Math.max(1, data.length);
  const barWidth = Math.min(compact ? 18 : 30, slot * 0.6);
  const baseline = y(min);

  return (
    <div ref={ref} className={cn('w-full', className)}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${h}`}
        preserveAspectRatio="xMidYMid meet"
        className="block h-auto w-full"
        role="img"
        aria-label={ariaLabel}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="var(--line)"
              strokeWidth={1}
              strokeDasharray="3 5"
              vectorEffect="non-scaling-stroke"
            />
            <text
              x={pad.left - 8}
              y={y(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              fontSize={compact ? 9.5 : 10.5}
              fill="var(--ink-soft)"
            >
              {valueFormat(tick)}
            </text>
          </g>
        ))}

        {data.map((item, index) => {
          const barX = pad.left + index * slot + (slot - barWidth) / 2;
          const top = y(item.value);
          const barHeight = Math.max(1, baseline - top);
          const isHighlight = item.highlight === true;
          const showValue =
            !compact || data.length <= 7 || index % 2 === 0 || index === data.length - 1;

          return (
            <g key={item.label}>
              <rect
                x={barX}
                y={top}
                width={barWidth}
                height={barHeight}
                rx={2}
                fill={isHighlight ? 'var(--gold)' : toneVar(item.tone ?? 1)}
                data-bar="v"
              />
              {showValue && (
                <text
                  x={barX + barWidth / 2}
                  y={top - 7}
                  textAnchor="middle"
                  fontSize={compact ? 9 : 10}
                  fill="var(--ink)"
                  fontWeight={isHighlight ? 700 : 500}
                >
                  {valueFormat(item.value)}
                </text>
              )}
              <text
                x={barX + barWidth / 2}
                y={h - 12}
                textAnchor="middle"
                fontSize={compact ? 9 : 10.5}
                fill="var(--ink)"
                fontWeight={isHighlight ? 700 : 500}
              >
                {item.label}
              </text>
            </g>
          );
        })}

        {target && (
          <g>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={y(target.value)}
              y2={y(target.value)}
              stroke="var(--gold)"
              strokeWidth={1}
              strokeDasharray="5 4"
              vectorEffect="non-scaling-stroke"
            />
            <text
              x={width - pad.right}
              y={y(target.value) - 6}
              textAnchor="end"
              fontSize={compact ? 9 : 10}
              fill="var(--ink-soft)"
              visibility={compact ? 'hidden' : 'visible'}
            >
              {target.label}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
