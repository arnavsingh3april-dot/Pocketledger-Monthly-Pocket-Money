import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_ORDER,
  CURRENCIES,
  CategoryId,
  CurrencyCode,
  ExpenseEntry,
  PRESET_PLANS,
  calculateAmounts,
  evaluateBudgetHealth,
  formatMoney,
  normalizeToHundred,
  rebalancePercentages,
  roundToTenth,
} from './budget';
import { AllocationChart } from './components/AllocationChart';
import { CategoryRow } from './components/CategoryRow';
import { SavingsForecast } from './components/SavingsForecast';
import { SpendingTracker } from './components/SpendingTracker';

const STORAGE_KEY = 'pocketledger_allocator_v1';

interface StoredState {
  currencyCode: CurrencyCode;
  allowance: number;
  percentages: Record<CategoryId, number>;
  locks: Record<CategoryId, boolean>;
  autoBalance: boolean;
  daysInMonth: number;
  currentDay: number;
  expenses: ExpenseEntry[];
  goalName: string;
  goalTarget: number;
}

const DEFAULT_LOCKS: Record<CategoryId, boolean> = {
  food: false,
  commute: false,
  supplies: false,
  fun: false,
  savings: false,
};

function getInitialState(): StoredState {
  const defaultCurrency: CurrencyCode = 'USD';
  const defaultConfig = CURRENCIES[defaultCurrency];
  const fallback: StoredState = {
    currencyCode: defaultCurrency,
    allowance: defaultConfig.defaultAllowance,
    percentages: { ...PRESET_PLANS[0].percentages },
    locks: { ...DEFAULT_LOCKS },
    autoBalance: true,
    daysInMonth: 30,
    currentDay: Math.min(30, new Date().getDate()),
    expenses: [],
    goalName: 'Emergency Buffer',
    goalTarget: defaultConfig.defaultGoalTarget,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    const currencyCode: CurrencyCode =
      parsed.currencyCode && parsed.currencyCode in CURRENCIES
        ? parsed.currencyCode
        : fallback.currencyCode;

    return {
      currencyCode,
      allowance:
        typeof parsed.allowance === 'number' && parsed.allowance >= 0
          ? parsed.allowance
          : CURRENCIES[currencyCode].defaultAllowance,
      percentages: parsed.percentages
        ? {
            food: Number(parsed.percentages.food ?? 35),
            commute: Number(parsed.percentages.commute ?? 15),
            supplies: Number(parsed.percentages.supplies ?? 15),
            fun: Number(parsed.percentages.fun ?? 15),
            savings: Number(parsed.percentages.savings ?? 20),
          }
        : fallback.percentages,
      locks: parsed.locks
        ? {
            food: Boolean(parsed.locks.food),
            commute: Boolean(parsed.locks.commute),
            supplies: Boolean(parsed.locks.supplies),
            fun: Boolean(parsed.locks.fun),
            savings: Boolean(parsed.locks.savings),
          }
        : fallback.locks,
      autoBalance:
        typeof parsed.autoBalance === 'boolean' ? parsed.autoBalance : true,
      daysInMonth:
        typeof parsed.daysInMonth === 'number' &&
        [28, 30, 31].includes(parsed.daysInMonth)
          ? parsed.daysInMonth
          : 30,
      currentDay:
        typeof parsed.currentDay === 'number' &&
        parsed.currentDay >= 1 &&
        parsed.currentDay <= 31
          ? parsed.currentDay
          : fallback.currentDay,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      goalName:
        typeof parsed.goalName === 'string'
          ? parsed.goalName
          : fallback.goalName,
      goalTarget:
        typeof parsed.goalTarget === 'number' && parsed.goalTarget >= 0
          ? parsed.goalTarget
          : CURRENCIES[currencyCode].defaultGoalTarget,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [state, setState] = useState<StoredState>(getInitialState);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(
    null
  );
  const [exportConfirmed, setExportConfirmed] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const currency = CURRENCIES[state.currencyCode];

  const amounts = useMemo(
    () =>
      calculateAmounts(state.allowance, state.percentages, currency.decimals),
    [state.allowance, state.percentages, currency.decimals]
  );

  const spentByCategory = useMemo(() => {
    const totals: Record<CategoryId, number> = {
      food: 0,
      commute: 0,
      supplies: 0,
      fun: 0,
      savings: 0,
    };
    for (const entry of state.expenses) {
      totals[entry.category] += entry.amount;
    }
    return totals;
  }, [state.expenses]);

  const totalPct = useMemo(
    () =>
      roundToTenth(
        CATEGORY_ORDER.reduce((sum, id) => sum + state.percentages[id], 0)
      ),
    [state.percentages]
  );

  const activePresetId = useMemo(() => {
    const found = PRESET_PLANS.find((plan) =>
      CATEGORY_ORDER.every(
        (id) => Math.abs(plan.percentages[id] - state.percentages[id]) < 0.15
      )
    );
    return found ? found.id : 'custom';
  }, [state.percentages]);

  const lockedCount = CATEGORY_ORDER.filter((id) => state.locks[id]).length;
  const canLockMore = lockedCount < CATEGORY_ORDER.length - 1;

  const healthNotes = useMemo(
    () =>
      evaluateBudgetHealth({
        allowance: state.allowance,
        percentages: state.percentages,
        amounts,
        spentByCategory,
        currency,
        daysInMonth: state.daysInMonth,
      }),
    [
      state.allowance,
      state.percentages,
      amounts,
      spentByCategory,
      currency,
      state.daysInMonth,
    ]
  );

  const handleCurrencyChange = (nextCode: CurrencyCode) => {
    if (nextCode === state.currencyCode) return;
    const prevCfg = CURRENCIES[state.currencyCode];
    const nextCfg = CURRENCIES[nextCode];

    setState((prev) => {
      const wasDefaultAllowance =
        prev.allowance === prevCfg.defaultAllowance ||
        prevCfg.quickAllowances.includes(prev.allowance);
      const wasDefaultGoal = prev.goalTarget === prevCfg.defaultGoalTarget;
      return {
        ...prev,
        currencyCode: nextCode,
        allowance: wasDefaultAllowance
          ? nextCfg.defaultAllowance
          : prev.allowance,
        goalTarget: wasDefaultGoal ? nextCfg.defaultGoalTarget : prev.goalTarget,
      };
    });
  };

  const handleAllowanceChange = (raw: string) => {
    if (raw === '') {
      setState((prev) => ({ ...prev, allowance: 0 }));
      return;
    }
    const parsed = parseFloat(raw);
    if (!Number.isNaN(parsed)) {
      setState((prev) => ({ ...prev, allowance: Math.max(0, parsed) }));
    }
  };

  const handleChangePercentage = (id: CategoryId, nextPct: number) => {
    setState((prev) => {
      if (prev.locks[id]) return prev;
      if (prev.autoBalance) {
        return {
          ...prev,
          percentages: rebalancePercentages(
            prev.percentages,
            prev.locks,
            id,
            nextPct
          ),
        };
      }
      return {
        ...prev,
        percentages: {
          ...prev.percentages,
          [id]: Math.max(0, Math.min(100, roundToTenth(nextPct))),
        },
      };
    });
  };

  const handleChangeAmount = (id: CategoryId, nextAmount: number) => {
    setState((prev) => {
      if (prev.locks[id] || prev.allowance <= 0) return prev;
      const pctFromAmount = Math.max(
        0,
        Math.min(100, roundToTenth((nextAmount / prev.allowance) * 100))
      );
      if (prev.autoBalance) {
        return {
          ...prev,
          percentages: rebalancePercentages(
            prev.percentages,
            prev.locks,
            id,
            pctFromAmount
          ),
        };
      }
      return {
        ...prev,
        percentages: {
          ...prev.percentages,
          [id]: pctFromAmount,
        },
      };
    });
  };

  const handleToggleLock = (id: CategoryId) => {
    setState((prev) => {
      const currentlyLocked = prev.locks[id];
      const currentLockedCount = CATEGORY_ORDER.filter(
        (catId) => prev.locks[catId]
      ).length;
      if (!currentlyLocked && currentLockedCount >= CATEGORY_ORDER.length - 1) {
        return prev;
      }
      return {
        ...prev,
        locks: {
          ...prev.locks,
          [id]: !currentlyLocked,
        },
      };
    });
  };

  const handleApplyPreset = (presetId: string) => {
    const plan = PRESET_PLANS.find((p) => p.id === presetId);
    if (!plan) return;
    setState((prev) => ({
      ...prev,
      percentages: { ...plan.percentages },
      locks: { ...DEFAULT_LOCKS },
      autoBalance: true,
    }));
  };

  const handleToggleAutoBalance = () => {
    setState((prev) => {
      const nextAuto = !prev.autoBalance;
      return {
        ...prev,
        autoBalance: nextAuto,
        percentages: nextAuto
          ? normalizeToHundred(prev.percentages, prev.locks)
          : prev.percentages,
      };
    });
  };

  const handleRebalanceNow = () => {
    setState((prev) => ({
      ...prev,
      percentages: normalizeToHundred(prev.percentages, prev.locks),
    }));
  };

  const handleResetPlan = () => {
    setState((prev) => ({
      ...prev,
      allowance: CURRENCIES[prev.currencyCode].defaultAllowance,
      percentages: { ...PRESET_PLANS[0].percentages },
      locks: { ...DEFAULT_LOCKS },
      autoBalance: true,
    }));
    setSelectedCategory(null);
  };

  const handleAddExpense = (entry: Omit<ExpenseEntry, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setState((prev) => ({
      ...prev,
      expenses: [{ ...entry, id }, ...prev.expenses],
    }));
  };

  const handleDeleteExpense = (id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  };

  const handleLoadSampleExpenses = () => {
    const today = new Date();
    const samples: ExpenseEntry[] = currency.sampleExpenses.map((s, idx) => {
      const d = new Date(today);
      d.setDate(Math.max(1, today.getDate() - s.dayOffset));
      return {
        id: `sample-${Date.now()}-${idx}`,
        category: s.category,
        title: s.title,
        amount: s.amount,
        date: d.toISOString().slice(0, 10),
      };
    });
    setState((prev) => ({
      ...prev,
      expenses: samples,
    }));
  };

  const handleClearExpenses = () => {
    setState((prev) => ({
      ...prev,
      expenses: [],
    }));
  };

  const handleExportCsv = () => {
    const headers = [
      'Category',
      'Share (%)',
      `Monthly Allocation (${currency.code})`,
      `Weekly Allocation (${currency.code})`,
      `Daily Allocation (${currency.code})`,
      `Logged Spent (${currency.code})`,
      `Remaining (${currency.code})`,
    ];

    const rows = CATEGORY_ORDER.map((id) => {
      const pct = state.percentages[id];
      const monthly = amounts[id];
      const weekly = (monthly * 7) / state.daysInMonth;
      const daily = monthly / state.daysInMonth;
      const spent = spentByCategory[id];
      const remaining = monthly - spent;
      return [
        `"${CATEGORIES[id].name}"`,
        pct.toFixed(1),
        monthly.toFixed(currency.decimals),
        weekly.toFixed(2),
        daily.toFixed(2),
        spent.toFixed(currency.decimals),
        remaining.toFixed(currency.decimals),
      ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'pocket-money-plan.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportConfirmed(true);
    window.setTimeout(() => setExportConfirmed(false), 2000);
  };

  const totalAllocatedAmount = CATEGORY_ORDER.reduce(
    (sum, id) => sum + amounts[id],
    0
  );
  const unallocatedAmount = state.allowance - totalAllocatedAmount;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: Brand wordmark — Nav links — 1 Primary action */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <a
            href="#allocator"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            PocketLedger
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#allocator"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Allocator
            </a>
            <a
              href="#spending-log"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Spending Log
            </a>
            <a
              href="#savings-forecast"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Savings Forecast
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-1"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{exportConfirmed ? 'Exported CSV' : 'Export CSV'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Page Heading + Monthly Allowance Input Bar */}
        <section id="allocator" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                Monthly Pocket Money Allocator
              </h1>
              <p className="text-sm text-slate-600 mt-1.5">
                Enter your monthly allowance, pin fixed expenses like a transit pass or savings target, and check realistic daily limits across food, commute, college supplies, fun, and savings.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 text-xs text-slate-500">
              <span>Month length</span>
              <div className="inline-flex p-0.5 bg-slate-200/70 rounded-lg">
                {[28, 30, 31].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        daysInMonth: days,
                        currentDay: Math.min(prev.currentDay, days),
                      }))
                    }
                    className={`px-2.5 py-1 font-mono text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      state.daysInMonth === days
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {days}d
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Primary Allowance Entry Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5">
                <label
                  htmlFor="monthly-allowance-input"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Monthly Allowance
                </label>
                <div className="flex items-stretch gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-lg font-semibold text-slate-400 pointer-events-none">
                      {currency.symbol}
                    </span>
                    <input
                      id="monthly-allowance-input"
                      type="number"
                      min={0}
                      step={currency.decimals === 0 ? 100 : 10}
                      value={state.allowance || ''}
                      onChange={(e) => handleAllowanceChange(e.target.value)}
                      placeholder="0"
                      className="w-full pl-9 pr-4 py-2.5 font-mono text-2xl font-semibold text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg tabular-nums focus:bg-white focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
                    />
                  </div>

                  <label className="sr-only" htmlFor="currency-select">
                    Currency
                  </label>
                  <select
                    id="currency-select"
                    value={state.currencyCode}
                    onChange={(e) =>
                      handleCurrencyChange(e.target.value as CurrencyCode)
                    }
                    className="px-3 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 shrink-0"
                  >
                    {Object.values(CURRENCIES).map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quick Allowance Buttons */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-slate-500 mr-1">Quick set:</span>
                  {currency.quickAllowances.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() =>
                        setState((prev) => ({ ...prev, allowance: amt }))
                      }
                      className={`px-2.5 py-1 font-mono text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                        state.allowance === amt
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                      }`}
                    >
                      {formatMoney(amt, currency)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Summary Metrics */}
              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4 lg:pl-6 lg:border-l lg:border-slate-200">
                <div>
                  <div className="text-xs text-slate-500">Daily Budget</div>
                  <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
                    {formatMoney(state.allowance / state.daysInMonth, currency)}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Across {state.daysInMonth} days
                  </div>
                </div>

                <div>
                  <div className="text-xs text-slate-500">
                    Spendable (Excl. Savings)
                  </div>
                  <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
                    {formatMoney(
                      Math.max(0, totalAllocatedAmount - amounts.savings),
                      currency
                    )}
                  </div>
                  <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                    {(100 - state.percentages.savings).toFixed(0)}% for monthly costs
                  </div>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <div className="text-xs text-slate-500">Monthly Savings</div>
                  <div className="font-mono text-lg font-semibold text-emerald-700 tabular-nums mt-0.5">
                    {formatMoney(amounts.savings, currency)}
                  </div>
                  <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                    {state.percentages.savings.toFixed(1)}% reserve
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2-Column Allocator Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Presets + Category Sliders */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
              {/* Presets & Mode Toolbar */}
              <div className="px-4 sm:px-5 py-4 border-b border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Category Allocation
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Drag sliders or enter exact amounts; pin any fixed cost before adjusting others
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleToggleAutoBalance}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                        state.autoBalance
                          ? 'bg-teal-50 text-teal-800 border-teal-200'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                      title="Automatically adjust unlocked categories so the total always equals 100%"
                    >
                      Auto-Balance: {state.autoBalance ? 'On' : 'Off'}
                    </button>

                    <button
                      type="button"
                      onClick={handleResetPlan}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

                {/* Preset Segmented Tabs */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {PRESET_PLANS.map((plan) => {
                    const isActive = activePresetId === plan.id;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => handleApplyPreset(plan.id)}
                        title={plan.summary}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {plan.name}
                      </button>
                    );
                  })}
                  {activePresetId === 'custom' && (
                    <span className="px-2 py-1 text-xs font-medium text-slate-500">
                      Custom split
                    </span>
                  )}
                </div>

                {/* Manual Mode Reconciliation Banner when != 100% */}
                {Math.abs(totalPct - 100) >= 0.05 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs">
                    <span className="text-amber-900 font-medium font-mono tabular-nums">
                      {totalPct < 100
                        ? `Unallocated: ${(100 - totalPct).toFixed(1)}% (${formatMoney(
                            unallocatedAmount,
                            currency
                          )})`
                        : `Over-allocated by ${(totalPct - 100).toFixed(
                            1
                          )}% (${formatMoney(
                            Math.abs(unallocatedAmount),
                            currency
                          )})`}
                    </span>
                    <button
                      type="button"
                      onClick={handleRebalanceNow}
                      className="px-2.5 py-1 text-xs font-semibold text-amber-900 bg-white border border-amber-300 rounded-md hover:bg-amber-100/60 transition-colors whitespace-nowrap shrink-0"
                    >
                      Rebalance to 100%
                    </button>
                  </div>
                )}
              </div>

              {/* 5 Category Rows */}
              <div className="divide-y divide-slate-200">
                {CATEGORY_ORDER.map((id) => (
                  <CategoryRow
                    key={id}
                    id={id}
                    allowance={state.allowance}
                    percentage={state.percentages[id]}
                    amount={amounts[id]}
                    spent={spentByCategory[id]}
                    isLocked={state.locks[id]}
                    isHighlighted={selectedCategory === id}
                    canLockMore={canLockMore}
                    currency={currency}
                    daysInMonth={state.daysInMonth}
                    onChangePercentage={handleChangePercentage}
                    onChangeAmount={handleChangeAmount}
                    onToggleLock={handleToggleLock}
                    onSelect={(catId) =>
                      setSelectedCategory((prev) =>
                        prev === catId ? null : catId
                      )
                    }
                  />
                ))}
              </div>
            </div>

            {/* Right Column: Visual Chart + Reality Check */}
            <div className="lg:col-span-5 space-y-6">
              <AllocationChart
                allowance={state.allowance}
                percentages={state.percentages}
                amounts={amounts}
                spentByCategory={spentByCategory}
                currency={currency}
                daysInMonth={state.daysInMonth}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
              />

              {/* Practical Reality Check */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-base font-semibold text-slate-900">
                  Plan Reality Check
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 mb-4">
                  Live assessment of your daily food buffer, reserve rate, and category caps
                </p>

                <div className="divide-y divide-slate-100">
                  {healthNotes.map((note) => (
                    <div key={note.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        {note.severity === 'good' && (
                          <CheckCircle2
                            className="w-4 h-4 text-emerald-600"
                            aria-hidden="true"
                          />
                        )}
                        {note.severity === 'caution' && (
                          <Info
                            className="w-4 h-4 text-amber-600"
                            aria-hidden="true"
                          />
                        )}
                        {note.severity === 'warning' && (
                          <AlertTriangle
                            className="w-4 h-4 text-rose-600"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div
                          className={`text-xs font-semibold ${
                            note.severity === 'good'
                              ? 'text-emerald-800'
                              : note.severity === 'caution'
                                ? 'text-amber-800'
                                : 'text-rose-800'
                          }`}
                        >
                          {note.label}
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                          {note.message}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Spending Log & Runway Tracker */}
        <SpendingTracker
          allowance={state.allowance}
          amounts={amounts}
          expenses={state.expenses}
          currency={currency}
          currentDay={state.currentDay}
          daysInMonth={state.daysInMonth}
          onChangeCurrentDay={(day) =>
            setState((prev) => ({ ...prev, currentDay: day }))
          }
          onAddExpense={handleAddExpense}
          onDeleteExpense={handleDeleteExpense}
          onLoadSampleExpenses={handleLoadSampleExpenses}
          onClearExpenses={handleClearExpenses}
        />

        {/* Savings & Goal Horizon */}
        <SavingsForecast
          monthlySavings={amounts.savings}
          savingsPercentage={state.percentages.savings}
          currency={currency}
          goalName={state.goalName}
          goalTarget={state.goalTarget}
          onChangeGoalName={(name) =>
            setState((prev) => ({ ...prev, goalName: name }))
          }
          onChangeGoalTarget={(target) =>
            setState((prev) => ({ ...prev, goalTarget: target }))
          }
        />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>PocketLedger · Monthly Pocket Money Allocator</span>
          <span>Saved automatically in your browser</span>
        </div>
      </footer>
    </div>
  );
}
