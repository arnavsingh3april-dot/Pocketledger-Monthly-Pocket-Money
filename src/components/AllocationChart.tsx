import React, { useState } from 'react';
import {
  CATEGORIES,
  CATEGORY_ORDER,
  CategoryId,
  CurrencyConfig,
  formatMoney,
} from '../budget';

interface AllocationChartProps {
  allowance: number;
  percentages: Record<CategoryId, number>;
  amounts: Record<CategoryId, number>;
  spentByCategory: Record<CategoryId, number>;
  currency: CurrencyConfig;
  daysInMonth: number;
  selectedCategory: CategoryId | null;
  onSelectCategory: (id: CategoryId | null) => void;
}

export const AllocationChart: React.FC<AllocationChartProps> = ({
  allowance,
  percentages,
  amounts,
  spentByCategory,
  currency,
  daysInMonth,
  selectedCategory,
  onSelectCategory,
}) => {
  const [hoveredId, setHoveredId] = useState<CategoryId | null>(null);
  const activeId = hoveredId ?? selectedCategory;

  const totalPct = CATEGORY_ORDER.reduce((sum, id) => sum + percentages[id], 0);
  const totalAllocatedAmount = CATEGORY_ORDER.reduce(
    (sum, id) => sum + amounts[id],
    0
  );
  const safeDenominator = totalPct > 100 ? totalPct : 100;

  // SVG Donut geometry
  const size = 216;
  const strokeWidth = 24;
  const center = size / 2;
  const radius = center - strokeWidth / 2 - 4;
  const circumference = 2 * Math.PI * radius;

  let cumulativeFraction = 0;
  const segments = CATEGORY_ORDER.map((id) => {
    const pct = Math.max(0, percentages[id]);
    const fraction = safeDenominator > 0 ? pct / safeDenominator : 0;
    const dashLength = fraction * circumference;
    const dashOffset = -cumulativeFraction * circumference;
    cumulativeFraction += fraction;

    return {
      id,
      pct,
      fraction,
      dashLength,
      dashOffset,
      color: CATEGORIES[id].color,
    };
  });

  const activeMeta = activeId ? CATEGORIES[activeId] : null;
  const activeAmount = activeId ? amounts[activeId] : totalAllocatedAmount;
  const activePct = activeId ? percentages[activeId] : totalPct;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Monthly Split Breakdown
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a category slice to inspect daily limits and spending
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-slate-500 block">Total Allocated</span>
          <span
            className={`font-mono text-sm font-semibold tabular-nums ${
              Math.abs(totalPct - 100) < 0.05
                ? 'text-slate-900'
                : totalPct > 100
                  ? 'text-rose-600'
                  : 'text-amber-700'
            }`}
          >
            {totalPct.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Horizontal Stacked Allocation Bar */}
      <div
        className="w-full h-3 rounded-md bg-slate-100 overflow-hidden flex mb-6"
        role="img"
        aria-label="Proportional monthly pocket money allocation bar"
      >
        {segments.map((seg) => {
          if (seg.fraction <= 0) return null;
          const isDimmed = activeId !== null && activeId !== seg.id;
          return (
            <button
              key={seg.id}
              type="button"
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() =>
                onSelectCategory(selectedCategory === seg.id ? null : seg.id)
              }
              style={{
                width: `${Math.max(0, seg.fraction * 100)}%`,
                backgroundColor: seg.color,
                opacity: isDimmed ? 0.35 : 1,
              }}
              className="h-full transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              title={`${CATEGORIES[seg.id].name}: ${seg.pct.toFixed(1)}% (${formatMoney(
                amounts[seg.id],
                currency
              )})`}
              aria-label={`${CATEGORIES[seg.id].name} ${seg.pct.toFixed(1)}%`}
            />
          );
        })}
      </div>

      {/* Donut Chart + Legend Table */}
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90"
            role="img"
            aria-label="Pocket money allocation donut chart"
          >
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="#F1F5F9"
              strokeWidth={strokeWidth}
            />
            {segments.map((seg) => {
              if (seg.dashLength <= 0.1) return null;
              const isSelected = activeId === seg.id;
              const isDimmed = activeId !== null && activeId !== seg.id;
              // Leave a subtle 1.5px visual seam between segments
              const visibleLength = Math.max(0, seg.dashLength - 1.5);
              return (
                <circle
                  key={seg.id}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isSelected ? strokeWidth + 3 : strokeWidth}
                  strokeDasharray={`${visibleLength} ${circumference}`}
                  strokeDashoffset={seg.dashOffset}
                  strokeLinecap="butt"
                  className="cursor-pointer transition-opacity duration-150"
                  style={{ opacity: isDimmed ? 0.3 : 1 }}
                  onMouseEnter={() => setHoveredId(seg.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() =>
                    onSelectCategory(selectedCategory === seg.id ? null : seg.id)
                  }
                />
              );
            })}
          </svg>

          {/* Center Summary Readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-6">
            <span className="text-xs font-medium text-slate-500 truncate max-w-full">
              {activeMeta ? activeMeta.name : 'Monthly Plan'}
            </span>
            <span className="font-mono text-xl font-semibold text-slate-900 tabular-nums mt-0.5">
              {formatMoney(activeAmount, currency)}
            </span>
            <span className="font-mono text-xs text-slate-500 tabular-nums mt-0.5">
              {activeMeta
                ? `${activePct.toFixed(1)}% · ${formatMoney(
                    activeAmount / daysInMonth,
                    currency
                  )}/day`
                : `of ${formatMoney(allowance, currency)}`}
            </span>
          </div>
        </div>

        {/* Category Breakdown List */}
        <div className="w-full flex-1 divide-y divide-slate-100">
          {CATEGORY_ORDER.map((id) => {
            const meta = CATEGORIES[id];
            const pct = percentages[id];
            const amt = amounts[id];
            const spent = spentByCategory[id];
            const isSelected = selectedCategory === id;
            const isHovered = hoveredId === id;
            const isOver = id !== 'savings' && amt > 0 && spent > amt;

            return (
              <button
                key={id}
                type="button"
                onMouseEnter={() => setHoveredId(id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() =>
                  onSelectCategory(selectedCategory === id ? null : id)
                }
                className={`w-full py-2.5 px-2.5 -mx-2.5 rounded-lg flex items-center justify-between gap-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                  isSelected || isHovered ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: meta.color }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {meta.shortName}
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      {formatMoney(amt / daysInMonth, currency)}/day
                      {spent > 0 && (
                        <span
                          className={
                            isOver ? ' text-rose-600 font-medium' : ' text-slate-500'
                          }
                        >
                          {' '}
                          · {formatMoney(spent, currency)} spent
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {formatMoney(amt, currency)}
                  </div>
                  <div className="font-mono text-xs text-slate-500 tabular-nums">
                    {pct.toFixed(1)}%
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
