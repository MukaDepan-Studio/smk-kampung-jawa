import { useRef } from 'react';
import { cn } from '@/lib/utils';
import { toneVar, useChartDrawIn, type ChartColour } from './chartUtils';

interface SparklineProps {
  values: number[];
  tone?: ChartColour;
  highlightLast?: boolean;
  ariaHidden?: boolean;
  className?: string;
}

const W = 120;
const H = 32;
const PAD = 4;

export function Sparkline({
  values,
  tone = 1,
  highlightLast = false,
  ariaHidden = true,
  className,
}: SparklineProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const animationKey = values.join('|');

  useChartDrawIn(svgRef, animationKey);

  if (values.length < 2) return null;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values.map((value, index): [number, number] => [
    PAD + (index / (values.length - 1)) * (W - PAD * 2),
    PAD + (1 - (value - min) / span) * (H - PAD * 2),
  ]);
  const line = points
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(' ');
  const last = points[points.length - 1];
  const previous = points[points.length - 2];
  const colour = toneVar(tone);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid meet"
      className={cn('block h-auto w-20 shrink-0', className)}
      aria-hidden={ariaHidden}
      role={ariaHidden ? undefined : 'img'}
    >
      <path
        d={line}
        fill="none"
        stroke={colour}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        data-draw={highlightLast ? undefined : ''}
      />
      {highlightLast && last && previous && (
        <>
          <path
            d={`M ${previous[0].toFixed(2)} ${previous[1].toFixed(2)} L ${last[0].toFixed(2)} ${last[1].toFixed(2)}`}
            fill="none"
            stroke="var(--gold)"
            strokeWidth={2}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <circle cx={last[0]} cy={last[1]} r={2.6} fill="var(--gold)" />
        </>
      )}
    </svg>
  );
}
