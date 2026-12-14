import React, { useMemo, useState } from 'react';

const CHART_WIDTH = 640;
const CHART_HEIGHT = 260;
const PADDING = { top: 20, right: 20, bottom: 28, left: 46 };
const Y_TICKS = [0, 2, 4, 6, 8, 10];

const ScoreChart = ({ data = [] }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const points = useMemo(() => {
    const plotWidth = CHART_WIDTH - PADDING.left - PADDING.right;
    const plotHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
    const count = data.length;

    return data.map((exam, index) => {
      const rawScore = Number(exam.userExamDto?.score);
      const score = Number.isFinite(rawScore)
        ? Math.min(10, Math.max(0, Number(rawScore.toFixed(2))))
        : 0;
      const x =
        count <= 1
          ? PADDING.left + plotWidth / 2
          : PADDING.left + (index / (count - 1)) * plotWidth;
      const y = PADDING.top + (1 - score / 10) * plotHeight;

      return {
        index,
        name: exam.title || `Bài ${index + 1}`,
        score,
        x,
        y,
      };
    });
  }, [data]);

  if (points.length === 0) {
    return null;
  }

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const plotHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
  const activePoint = hoveredIndex != null ? points[hoveredIndex] : null;

  return (
    <div className="aura-chart relative select-none">
      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        className="h-full w-full overflow-visible"
        role="img"
        aria-label="Biểu đồ tiến độ điểm số"
        onMouseLeave={() => setHoveredIndex(null)}
      >
        {Y_TICKS.map((tick) => {
          const y = PADDING.top + (1 - tick / 10) * plotHeight;
          return (
            <g key={tick}>
              <line
                x1={PADDING.left}
                x2={CHART_WIDTH - PADDING.right}
                y1={y}
                y2={y}
                stroke="var(--aura-border)"
                strokeDasharray="3 3"
              />
              <text
                x={PADDING.left - 10}
                y={y + 4}
                textAnchor="end"
                fill="var(--aura-muted)"
                fontSize="11"
              >
                {tick}
              </text>
            </g>
          );
        })}

        <line
          x1={PADDING.left}
          x2={PADDING.left}
          y1={PADDING.top}
          y2={CHART_HEIGHT - PADDING.bottom}
          stroke="var(--aura-border)"
        />
        <line
          x1={PADDING.left}
          x2={CHART_WIDTH - PADDING.right}
          y1={CHART_HEIGHT - PADDING.bottom}
          y2={CHART_HEIGHT - PADDING.bottom}
          stroke="var(--aura-border)"
        />

        <text
          x={14}
          y={PADDING.top + plotHeight / 2}
          transform={`rotate(-90 14 ${PADDING.top + plotHeight / 2})`}
          textAnchor="middle"
          fill="var(--aura-muted)"
          fontSize="11"
        >
          Điểm số
        </text>

        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="var(--aura-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}

        {points.map((point) => {
          const isActive = hoveredIndex === point.index;
          return (
            <g
              key={`${point.name}-${point.index}`}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIndex(point.index)}
              onFocus={() => setHoveredIndex(point.index)}
              onBlur={() => setHoveredIndex(null)}
              tabIndex={0}
            >
              <circle
                cx={point.x}
                cy={point.y}
                r={14}
                fill="transparent"
              />
              <circle
                cx={point.x}
                cy={point.y}
                r={isActive ? 6 : 4}
                fill="var(--aura-surface)"
                stroke="var(--aura-primary)"
                strokeWidth="2.5"
              />
            </g>
          );
        })}
      </svg>

      {activePoint && (
        <div
          className="pointer-events-none absolute top-2 right-3 rounded-xl border border-[var(--aura-border)] bg-[var(--aura-surface)] px-3 py-2 text-xs shadow-md"
          role="status"
        >
          <p className="font-bold text-[var(--aura-text)] max-w-[200px] truncate">
            {activePoint.name}
          </p>
          <p className="mt-0.5 font-semibold text-primary">
            Điểm: {activePoint.score}/10
          </p>
        </div>
      )}
    </div>
  );
};

export default ScoreChart;
