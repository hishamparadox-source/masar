import React from 'react';

interface SleepCurveColumnProps {
  sleepValues: (number | null)[];
  rowHeightPx: number;
  compact?: boolean;
}

const MIN_HOURS = 4;
const MAX_HOURS = 10;
const GRID_MARKS = [4, 6, 8, 10];

export const SleepCurveColumn: React.FC<SleepCurveColumnProps> = ({
  sleepValues,
  rowHeightPx,
  compact = false,
}) => {
  const width = compact ? 96 : 124;
  const padX = compact ? 10 : 12;
  const totalHeight = Math.max(1, sleepValues.length) * rowHeightPx;

  const hourToX = (hours: number) => {
    const clamped = Math.max(MIN_HOURS, Math.min(MAX_HOURS, hours));
    const ratio = (clamped - MIN_HOURS) / (MAX_HOURS - MIN_HOURS);
    return padX + ratio * (width - padX * 2);
  };

  const points: { x: number; y: number; hours: number; idx: number }[] = [];
  sleepValues.forEach((val, idx) => {
    if (typeof val === 'number' && !Number.isNaN(val)) {
      points.push({
        x: hourToX(val),
        y: (idx + 0.5) * rowHeightPx,
        hours: val,
        idx,
      });
    }
  });

  // Build segments: solid when adjacent days, dashed across missing days
  const segments: { d: string; dashed: boolean }[] = [];
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const isAdjacent = curr.idx === prev.idx + 1;
    segments.push({
      d: `M ${prev.x.toFixed(1)} ${prev.y.toFixed(1)} L ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`,
      dashed: !isAdjacent,
    });
  }

  return (
    <div
      className="relative w-full select-none overflow-hidden"
      style={{ height: `${totalHeight}px`, minWidth: `${width}px` }}
      dir="ltr"
    >
      <svg
        width="100%"
        height={totalHeight}
        viewBox={`0 0 ${width} ${totalHeight}`}
        preserveAspectRatio="none"
        className="block"
      >
        {/* Horizontal row dividers matching table rows */}
        {sleepValues.map((_, idx) =>
          idx > 0 ? (
            <line
              key={`row-${idx}`}
              x1={0}
              y1={idx * rowHeightPx}
              x2={width}
              y2={idx * rowHeightPx}
              stroke="#E5E8E5"
              strokeWidth={compact ? 0.6 : 1}
            />
          ) : null
        )}

        {/* Vertical hour reference gridlines (4h, 6h, 8h, 10h) */}
        {GRID_MARKS.map((mark) => {
          const x = hourToX(mark);
          return (
            <line
              key={`grid-${mark}`}
              x1={x}
              y1={0}
              x2={x}
              y2={totalHeight}
              stroke={mark === 8 ? '#B6C7BF' : '#DCE1DC'}
              strokeWidth={mark === 8 ? 1 : 0.75}
              strokeDasharray={mark === 8 ? undefined : '2 2'}
            />
          );
        })}

        {/* Connecting polyline segments */}
        {segments.map((seg, i) => (
          <path
            key={`seg-${i}`}
            d={seg.d}
            fill="none"
            stroke="#14533C"
            strokeWidth={compact ? 1.5 : 2}
            strokeDasharray={seg.dashed ? '3 3' : undefined}
            strokeLinecap="round"
          />
        ))}

        {/* Logged sleep data points */}
        {points.map((pt) => (
          <g key={`pt-${pt.idx}`}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={compact ? 2.6 : 3.6}
              fill="#14533C"
              stroke="#FFFFFF"
              strokeWidth={compact ? 0.8 : 1.2}
            />
            {!compact && (
              <text
                x={pt.x + (pt.hours >= 9 ? -7 : 7)}
                y={pt.y + 3}
                fontSize="8.5"
                fontFamily="IBM Plex Mono, monospace"
                fill="#2E3833"
                textAnchor={pt.hours >= 9 ? 'end' : 'start'}
              >
                {pt.hours}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
};
