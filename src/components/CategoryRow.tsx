import React from 'react';
import { Lock, Unlock } from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  CurrencyConfig,
  formatMoney,
} from '../budget';

interface CategoryRowProps {
  id: CategoryId;
  allowance: number;
  percentage: number;
  amount: number;
  spent: number;
  isLocked: boolean;
  isHighlighted: boolean;
  canLockMore: boolean;
  currency: CurrencyConfig;
  daysInMonth: number;
  onChangePercentage: (id: CategoryId, nextPct: number) => void;
  onChangeAmount: (id: CategoryId, nextAmount: number) => void;
  onToggleLock: (id: CategoryId) => void;
  onSelect: (id: CategoryId) => void;
}

export const CategoryRow: React.FC<CategoryRowProps> = ({
  id,
  allowance,
  percentage,
  amount,
  spent,
  isLocked,
  isHighlighted,
  canLockMore,
  currency,
  daysInMonth,
  onChangePercentage,
  onChangeAmount,
  onToggleLock,
  onSelect,
}) => {
  const meta = CATEGORIES[id];
  const dailyAllowance = amount / daysInMonth;
  const weeklyAllowance = (amount * 7) / daysInMonth;
  const remaining = amount - spent;
  const spentRatio = amount > 0 ? Math.min(100, (spent / amount) * 100) : 0;
  const isOver = id !== 'savings' && spent > amount;

  const handlePctInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (Number.isNaN(val)) {
      onChangePercentage(id, 0);
      return;
    }
    onChangePercentage(id, Math.max(0, Math.min(100, val)));
  };

  const handleAmtInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (Number.isNaN(val)) {
      onChangeAmount(id, 0);
      return;
    }
    onChangeAmount(id, Math.max(0, val));
  };

  const sliderBackground = `linear-gradient(to right, ${meta.color} 0%, ${meta.color} ${Math.min(
    100,
    percentage
  )}%, #E2E8F0 ${Math.min(100, percentage)}%, #E2E8F0 100%)`;

  return (
    <div
      onClick={() => onSelect(id)}
      className={`py-4 px-4 sm:px-5 transition-colors duration-150 ${
        isHighlighted ? 'bg-slate-50/90' : 'hover:bg-slate-50/40'
      }`}
    >
      {/* Top Line: Category Identity & Lock Button */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span
              className="w-2.5 h-2.5 rounded-xs shrink-0"
              style={{ backgroundColor: meta.color }}
              aria-hidden="true"
            />
            <h3 className="text-sm font-semibold text-slate-900">
              {meta.name}
            </h3>
            <span className="text-xs text-slate-400 hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="text-xs text-slate-500 truncate hidden sm:inline">
              {meta.examples}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 sm:hidden">
            {meta.examples}
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleLock(id);
          }}
          disabled={!isLocked && !canLockMore}
          title={
            isLocked
              ? `Unlock ${meta.name} so it rebalances with other categories`
              : canLockMore
                ? `Lock ${meta.name} at its current share`
                : 'At least one category must stay unlocked to auto-balance'
          }
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 disabled:opacity-40 disabled:cursor-not-allowed ${
            isLocked
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
          }`}
        >
          {isLocked ? (
            <Lock className="w-3 h-3" aria-hidden="true" />
          ) : (
            <Unlock className="w-3 h-3" aria-hidden="true" />
          )}
          <span>{isLocked ? 'Pinned' : 'Pin'}</span>
        </button>
      </div>

      {/* Controls Line: Slider + Direct % and Amount Inputs */}
      <div
        className="mt-3 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-1 flex items-center">
          <input
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={percentage}
            disabled={isLocked}
            onChange={(e) => onChangePercentage(id, parseFloat(e.target.value))}
            aria-label={`${meta.name} percentage`}
            style={
              {
                '--slider-color': meta.color,
                background: sliderBackground,
                borderRadius: '3px',
                height: '6px',
              } as React.CSSProperties
            }
            className="allocator-slider w-full"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Percentage Box */}
          <label className="relative flex items-center">
            <span className="sr-only">{meta.name} percentage</span>
            <input
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={Number(percentage.toFixed(1))}
              disabled={isLocked}
              onChange={handlePctInput}
              className="w-20 pl-2.5 pr-6 py-1.5 text-right font-mono text-sm font-medium text-slate-900 bg-white border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 disabled:bg-slate-100 disabled:text-slate-500"
            />
            <span className="absolute right-2.5 text-xs font-mono text-slate-400 pointer-events-none">
              %
            </span>
          </label>

          {/* Currency Amount Box */}
          <label className="relative flex items-center">
            <span className="sr-only">{meta.name} monthly amount</span>
            <span className="absolute left-2.5 text-xs font-mono text-slate-400 pointer-events-none">
              {currency.symbol}
            </span>
            <input
              type="number"
              min={0}
              max={Math.max(allowance * 2, 100000)}
              step={currency.decimals === 0 ? 50 : 5}
              value={
                currency.decimals === 0
                  ? Math.round(amount)
                  : Number(amount.toFixed(2))
              }
              disabled={isLocked || allowance <= 0}
              onChange={handleAmtInput}
              className="w-28 pl-6 pr-2.5 py-1.5 text-right font-mono text-sm font-semibold text-slate-900 bg-white border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 disabled:bg-slate-100 disabled:text-slate-500"
            />
          </label>
        </div>
      </div>

      {/* Footer Telemetry Line: Daily / Weekly / Remaining */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-slate-500">
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span>{formatMoney(dailyAllowance, currency)}/day</span>
          <span aria-hidden="true">·</span>
          <span>{formatMoney(weeklyAllowance, currency)}/wk</span>
        </div>

        <div className="flex items-center gap-2.5 font-mono tabular-nums">
          {spent > 0 ? (
            <>
              <span className="text-slate-500">
                {id === 'savings' ? 'Saved' : 'Spent'}:{' '}
                {formatMoney(spent, currency)}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  isOver
                    ? 'text-rose-600 font-medium'
                    : id === 'savings'
                      ? 'text-emerald-700 font-medium'
                      : 'text-slate-700 font-medium'
                }
              >
                {id === 'savings'
                  ? remaining <= 0
                    ? 'Goal met'
                    : `${formatMoney(remaining, currency)} left to save`
                  : isOver
                    ? `Over by ${formatMoney(Math.abs(remaining), currency)}`
                    : `${formatMoney(remaining, currency)} left`}
              </span>
            </>
          ) : (
            <span>
              {id === 'savings' ? 'Target' : 'Limit'}:{' '}
              {formatMoney(amount, currency)}/mo
            </span>
          )}
        </div>
      </div>

      {/* Subtle Category Utilization Bar when expenses exist */}
      {spent > 0 && amount > 0 && (
        <div className="mt-2 w-full h-1 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full transition-all duration-150"
            style={{
              width: `${spentRatio}%`,
              backgroundColor: isOver ? '#DC2626' : meta.color,
            }}
          />
        </div>
      )}
    </div>
  );
};
