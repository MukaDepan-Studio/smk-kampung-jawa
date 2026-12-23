import { useRef } from 'react';
import { cn } from '@/lib/utils';
import { sumValues, toneVar, useChartDrawIn, type ChartColour } from './chartUtils';

export interface DonutDatum {
  label: string;
  value: number;
  tone: ChartColour;
}

interface DonutProps {
  data: DonutDatum[];
  ariaLabel: string;
  centerValue: string;
  centerLabel: string;
  className?: string;
}

const SIZE = 200;
const RADIUS = 72;
const STROKE = 24;
const GAP = 3;

export function Donut({ data, ariaLabel, centerValue, centerLabel, className }: DonutProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const total = sumValues(data);
  const circumference = 2 * Math.PI * RADIUS;
  const animationKey = data.map((item) => `${item.label}=${item.value}`).join('|');

  useChartDrawIn(svgRef, animationKey);

  let cursor = 0;
  const segments = data.map((item) => {
    const fraction = total > 0 ? item.value / total : 0;
    const start = cursor * circumference;
    const length = Math.max(0, fraction * circumference - GAP);
    cursor += fraction;
    return { ...item, start, length };
  });

  return (
    <div className={cn('mx-auto w-full max-w-[224px]', className)}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        preserveAspectRatio="xMidYMid meet"
        className="block h-auto w-full"
        role="img"
        aria-label={ariaLabel}
      >
        {total > 0 ? (
          segments.map((segment) => (
            <circle
              key={segment.label}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={toneVar(segment.tone)}
              strokeWidth={STROKE}
              strokeDasharray={`${segment.length} ${circumference - segment.length}`}
              strokeDashoffset={-segment.start}
              transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
              data-arc=""
            />
          ))
        ) : (
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="var(--line)"
            strokeWidth={STROKE}
          />
        )}

        <text
          x={SIZE / 2}
          y={SIZE / 2 - 2}
          textAnchor="middle"
          fontFamily="var(--font-condensed)"
          fontSize={32}
          fontWeight={600}
          fill="var(--ink)"
        >
          {centerValue}
        </text>
        <text
          x={SIZE / 2}
          y={SIZE / 2 + 20}
          textAnchor="middle"
          fontSize={10}
          letterSpacing="0.14em"
          fill="var(--muted)"
        >
          {centerLabel.toUpperCase()}
        </text>
      </svg>
    </div>
  );
}
