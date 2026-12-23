import { useRef } from 'react';
import { cn } from '@/lib/utils';
import {
  formatNumber,
  toneVar,
  useChartDrawIn,
  useChartWidth,
  type ChartTone,
} from './chartUtils';

export interface LinePoint {
  label: string;
  value: number;
}

export interface LineSeries {
  id: string;
  points: LinePoint[];
  tone?: ChartTone;
  area?: boolean;
  dashed?: boolean;
}

interface LineChartProps {
  series: LineSeries[];
  domain: [number, number];
  ticks: number[];
  ariaLabel: string;
  /** Index of the point that carries the gold "current" treatment. */
  highlightIndex?: number;
  valueFormat?: (value: number) => string;
  height?: number;
  className?: string;
}

function pathFrom(points: Array<[number, number]>): string {
  return points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
}

export function LineChart({
  series,
  domain,
  ticks,
  ariaLabel,
  highlightIndex,
  valueFormat = formatNumber,
  height,
  className,
}: LineChartProps) {
  const { ref, width } = useChartWidth(680);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const compact = width < 520;
  const h = height ?? (compact ? 248 : 304);

  const pad = {
    top: 28,
    right: compact ? 16 : 26,
    bottom: 32,
    left: compact ? 44 : 58,
  };
  const plotW = Math.max(10, width - pad.left - pad.right);
  const plotH = Math.max(10, h - pad.top - pad.bottom);
  const [min, max] = domain;
  const span = max - min || 1;

  const pointCount = Math.max(2, ...series.map((item) => item.points.length));
  const x = (index: number) => pad.left + (index / (pointCount - 1)) * plotW;
  const y = (value: number) => pad.top + (1 - (value - min) / span) * plotH;

  const primary = series[0];
  const primaryPoints: Array<[number, number]> =
    primary?.points.map((point, index) => [x(index), y(point.value)]) ?? [];

  const highlight =
    typeof highlightIndex === 'number' && highlightIndex >= 0 && highlightIndex < primaryPoints.length
      ? highlightIndex
      : -1;
  const highlightPoint = highlight >= 0 ? primaryPoints[highlight] : undefined;
  const highlightPrev = highlight > 0 ? primaryPoints[highlight - 1] : undefined;

  const animationKey = `${series.map((item) => `${item.id}:${item.points.length}`).join('|')}:${highlight}`;

  useChartDrawIn(svgRef, animationKey);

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
              fontSize={compact ? 10 : 11}
              fill="var(--ink-soft)"
            >
              {formatNumber(tick)}
            </text>
          </g>
        ))}

        {series.map((item) => {
          const points = item.points.map((point, index): [number, number] => [x(index), y(point.value)]);
          const line = pathFrom(points);
          const tone = toneVar(item.tone ?? 1);
          const areaPath =
            item.area && points.length > 0
              ? `M ${points[0]?.[0].toFixed(2)} ${(pad.top + plotH).toFixed(2)} ${points
                  .map(([px, py]) => `L ${px.toFixed(2)} ${py.toFixed(2)}`)
                  .join(' ')} L ${points[points.length - 1]?.[0].toFixed(2)} ${(pad.top + plotH).toFixed(2)} Z`
              : null;

          return (
            <g key={item.id}>
              {areaPath && <path d={areaPath} fill={tone} opacity={0.07} stroke="none" />}
              <path
                d={line}
                fill="none"
                stroke={tone}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={item.dashed ? '6 6' : undefined}
                vectorEffect="non-scaling-stroke"
                data-draw={item.dashed ? undefined : ''}
              />
            </g>
          );
        })}

        {highlightPrev && highlightPoint && (
          <path
            d={pathFrom([highlightPrev, highlightPoint])}
            fill="none"
            stroke="var(--gold)"
            strokeWidth={2}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            data-draw=""
          />
        )}

        {primaryPoints.map(([px, py], index) => {
          const isHighlight = index === highlight;
          return (
            <circle
              key={primary?.points[index]?.label ?? index}
              cx={px}
              cy={py}
              r={isHighlight ? 5 : 3.5}
              fill={isHighlight ? 'var(--gold)' : toneVar(primary?.tone ?? 1)}
              stroke="var(--surface)"
              strokeWidth={isHighlight ? 2 : 1.5}
            />
          );
        })}

        {primary?.points.map((point, index) => {
          const px = x(index);
          const anchor = index === 0 ? 'start' : index === primary.points.length - 1 ? 'end' : 'middle';
          const offset = index === 0 ? 2 : index === primary.points.length - 1 ? -2 : 0;
          return (
            <text
              key={`value-${point.label}`}
              x={px + offset}
              y={y(point.value) - 12}
              textAnchor={anchor}
              fontSize={compact ? 9.5 : 10.5}
              fill="var(--ink)"
              fontWeight={index === highlight ? 700 : 500}
            >
              {valueFormat(point.value)}
            </text>
          );
        })}

        {primary?.points.map((point, index) => (
          <text
            key={`label-${point.label}`}
            x={x(index)}
            y={h - 10}
            textAnchor="middle"
            fontSize={compact ? 10 : 11}
            fill="var(--ink)"
            fontWeight={index === highlight ? 700 : 500}
          >
            {point.label}
          </text>
        ))}
      </svg>
    </div>
  );
}
