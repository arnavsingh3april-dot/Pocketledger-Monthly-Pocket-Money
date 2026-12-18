import React from 'react';
import { CurrencyConfig, formatMoney } from '../budget';

interface SavingsForecastProps {
  monthlySavings: number;
  savingsPercentage: number;
  currency: CurrencyConfig;
  goalName: string;
  goalTarget: number;
  onChangeGoalName: (name: string) => void;
  onChangeGoalTarget: (target: number) => void;
}

export const SavingsForecast: React.FC<SavingsForecastProps> = ({
  monthlySavings,
  savingsPercentage,
  currency,
  goalName,
  goalTarget,
  onChangeGoalName,
  onChangeGoalTarget,
}) => {
  const safeMonthly = Math.max(0, monthlySavings);
  const safeTarget = Math.max(0, goalTarget);
  const monthsToGoal =
    safeMonthly > 0 && safeTarget > 0
      ? Math.ceil(safeTarget / safeMonthly)
      : null;

  const milestones = [
    { label: '1 Semester (4 mo)', months: 4 },
    { label: 'Mid-Year (6 mo)', months: 6 },
    { label: 'Academic Year (9 mo)', months: 9 },
    { label: 'Full Year (12 mo)', months: 12 },
  ];

  const maxProjection = Math.max(safeMonthly * 12, safeTarget, 1);

  return (
    <section
      id="savings-forecast"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Savings & Goal Horizon
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Project how your {savingsPercentage.toFixed(1)}% monthly savings (
            <span className="font-mono tabular-nums text-slate-700 font-medium">
              {formatMoney(safeMonthly, currency)}/mo
            </span>
            ) compounds over the semester and year
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Target Goal
            </label>
            <input
              type="text"
              value={goalName}
              onChange={(e) => onChangeGoalName(e.target.value)}
              placeholder="Emergency Buffer"
              className="w-44 px-3 py-1.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Target Amount ({currency.symbol})
            </label>
            <input
              type="number"
              min={0}
              step={currency.decimals === 0 ? 500 : 50}
              value={safeTarget}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                onChangeGoalTarget(Number.isNaN(v) ? 0 : Math.max(0, v));
              }}
              className="w-32 px-3 py-1.5 text-right font-mono text-sm font-medium text-slate-900 bg-white border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:border-teal-700"
            />
          </div>
        </div>
      </div>

      {/* Milestone Strip */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200/80">
          <div className="text-xs font-medium text-emerald-800 truncate">
            {goalName.trim() || 'Savings Goal'}
          </div>
          <div className="font-mono text-xl font-semibold text-emerald-950 tabular-nums mt-1">
            {monthsToGoal !== null
              ? `${monthsToGoal} ${monthsToGoal === 1 ? 'month' : 'months'}`
              : safeTarget === 0
                ? 'Set target'
                : 'No savings'}
          </div>
          <div className="text-xs text-emerald-800/80 mt-0.5 font-mono tabular-nums">
            to reach {formatMoney(safeTarget, currency)}
          </div>
        </div>

        {milestones.map((m) => {
          const accumulated = safeMonthly * m.months;
          const pctOfGoal =
            safeTarget > 0
              ? Math.min(100, Math.round((accumulated / safeTarget) * 100))
              : 0;
          const barWidth = Math.min(100, (accumulated / maxProjection) * 100);

          return (
            <div
              key={m.months}
              className="p-4 rounded-lg border border-slate-200 bg-white flex flex-col justify-between"
            >
              <div>
                <div className="text-xs text-slate-500">{m.label}</div>
                <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-1">
                  {formatMoney(accumulated, currency)}
                </div>
              </div>
              <div className="mt-3">
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-150"
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
                {safeTarget > 0 && (
                  <div className="text-xs text-slate-500 font-mono tabular-nums mt-1.5">
                    {pctOfGoal}% of target
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
