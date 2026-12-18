import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_ORDER,
  CategoryId,
  CurrencyConfig,
  ExpenseEntry,
  formatMoney,
} from '../budget';

interface SpendingTrackerProps {
  allowance: number;
  amounts: Record<CategoryId, number>;
  expenses: ExpenseEntry[];
  currency: CurrencyConfig;
  currentDay: number;
  daysInMonth: number;
  onChangeCurrentDay: (day: number) => void;
  onAddExpense: (entry: Omit<ExpenseEntry, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
  onLoadSampleExpenses: () => void;
  onClearExpenses: () => void;
}

export const SpendingTracker: React.FC<SpendingTrackerProps> = ({
  allowance,
  amounts,
  expenses,
  currency,
  currentDay,
  daysInMonth,
  onChangeCurrentDay,
  onAddExpense,
  onDeleteExpense,
  onLoadSampleExpenses,
  onClearExpenses,
}) => {
  const [category, setCategory] = useState<CategoryId>('food');
  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [filterCat, setFilterCat] = useState<CategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const spentTotal = useMemo(
    () =>
      expenses
        .filter((e) => e.category !== 'savings')
        .reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const savedTotal = useMemo(
    () =>
      expenses
        .filter((e) => e.category === 'savings')
        .reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const nonSavingsBudget = useMemo(
    () =>
      CATEGORY_ORDER.filter((id) => id !== 'savings').reduce(
        (sum, id) => sum + amounts[id],
        0
      ),
    [amounts]
  );

  const remainingSpendable = nonSavingsBudget - spentTotal;
  const daysRemaining = Math.max(1, daysInMonth - currentDay + 1);
  const safeDailyLeft = remainingSpendable / daysRemaining;

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenses.filter((entry) => {
      if (filterCat !== 'all' && entry.category !== filterCat) return false;
      if (q && !entry.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [expenses, filterCat, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amountInput);
    if (!title.trim()) {
      setFormError('Enter a short description for this entry.');
      return;
    }
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setFormError('Enter a positive amount greater than zero.');
      return;
    }

    onAddExpense({
      category,
      title: title.trim(),
      amount: parsedAmount,
      date: date || new Date().toISOString().slice(0, 10),
    });
    setTitle('');
    setAmountInput('');
    setFormError(null);
  };

  return (
    <section
      id="spending-log"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Section Header + Pacing Strip */}
      <div className="p-6 border-b border-slate-200">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Monthly Spending Log & Runway
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Record real purchases or transfers to test how well your allowance split holds up
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <span className="whitespace-nowrap">Day of month:</span>
              <input
                type="number"
                min={1}
                max={daysInMonth}
                value={currentDay}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!Number.isNaN(val)) {
                    onChangeCurrentDay(
                      Math.max(1, Math.min(daysInMonth, val))
                    );
                  }
                }}
                className="w-14 px-2 py-1 text-center font-mono text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-md tabular-nums focus:outline-none focus:border-teal-700"
              />
              <span className="font-mono text-slate-400">/{daysInMonth}</span>
            </label>

            <button
              type="button"
              onClick={onLoadSampleExpenses}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0"
            >
              Load Sample Week
            </button>
            {expenses.length > 0 && (
              <button
                type="button"
                onClick={onClearExpenses}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50/40 transition-colors whitespace-nowrap shrink-0"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* 4-column Pacing Metrics */}
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border border-slate-200 rounded-lg bg-slate-50/60">
          <div className="p-3.5">
            <div className="text-xs text-slate-500">Spendable Budget</div>
            <div className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
              {formatMoney(nonSavingsBudget, currency)}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Excludes {formatMoney(amounts.savings, currency)} savings
            </div>
          </div>

          <div className="p-3.5">
            <div className="text-xs text-slate-500">Logged Expenses</div>
            <div className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
              {formatMoney(spentTotal, currency)}
            </div>
            <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
              {allowance > 0
                ? `${((spentTotal / Math.max(1, nonSavingsBudget)) * 100).toFixed(
                    0
                  )}% of spendable`
                : 'No allowance set'}
            </div>
          </div>

          <div className="p-3.5">
            <div className="text-xs text-slate-500">Remaining Runway</div>
            <div
              className={`font-mono text-base font-semibold tabular-nums mt-0.5 ${
                remainingSpendable < 0 ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              {formatMoney(remainingSpendable, currency)}
            </div>
            <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
              {daysRemaining} {daysRemaining === 1 ? 'day' : 'days'} left ·{' '}
              {formatMoney(Math.max(0, safeDailyLeft), currency)}/day
            </div>
          </div>

          <div className="p-3.5">
            <div className="text-xs text-slate-500">Savings Deposited</div>
            <div className="font-mono text-base font-semibold text-emerald-700 tabular-nums mt-0.5">
              {formatMoney(savedTotal, currency)}
            </div>
            <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
              Target: {formatMoney(amounts.savings, currency)}
            </div>
          </div>
        </div>
      </div>

      {/* Add Entry Form */}
      <form
        onSubmit={handleSubmit}
        className="px-6 py-4 bg-slate-50/50 border-b border-slate-200"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-3">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId)}
              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
            >
              {CATEGORY_ORDER.map((id) => (
                <option key={id} value={id}>
                  {CATEGORIES[id].name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Description
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="e.g. Campus lunch, bus pass, notebook"
              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Amount ({currency.symbol})
            </label>
            <input
              type="number"
              min={0}
              step={currency.decimals === 0 ? 1 : '0.01'}
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder={currency.decimals === 0 ? '150' : '12.50'}
              className="w-full px-3 py-2 font-mono text-sm text-slate-900 bg-white border border-slate-200 rounded-lg tabular-nums placeholder:text-slate-400 focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-2.5 py-2 font-mono text-xs text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
            />
          </div>

          <div className="sm:col-span-1">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1"
              title="Add entry"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span className="sm:sr-only">Add Entry</span>
            </button>
          </div>
        </div>
        {formError && (
          <p className="mt-2 text-xs text-rose-600 font-medium">{formError}</p>
        )}
      </form>

      {/* Filter Toolbar */}
      <div className="px-6 py-3 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          <button
            type="button"
            onClick={() => setFilterCat('all')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              filterCat === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({expenses.length})
          </button>
          {CATEGORY_ORDER.map((id) => {
            const count = expenses.filter((e) => e.category === id).length;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setFilterCat(id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filterCat === id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {CATEGORIES[id].shortName}
                {count > 0 ? ` (${count})` : ''}
              </button>
            );
          })}
        </div>

        <label className="relative flex items-center w-full md:w-64">
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter entries..."
            className="w-full pl-8 pr-3 py-1.5 text-xs text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:border-teal-700"
          />
        </label>
      </div>

      {/* Ledger Table or Empty State */}
      {expenses.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-sm font-medium text-slate-800">
            No expenses or transfers logged yet
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Add your daily purchases above to see remaining category balances and safe daily spending limits, or load a sample student week.
          </p>
          <button
            type="button"
            onClick={onLoadSampleExpenses}
            className="mt-4 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Load Sample Week
          </button>
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-sm text-slate-600">
            No entries match your current filter.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-slate-50/40">
                <th className="py-2.5 px-6">Description</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4 text-right">Amount</th>
                <th className="py-2.5 px-6 text-right w-14">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredExpenses.map((entry) => {
                const cat = CATEGORIES[entry.category];
                return (
                  <tr
                    key={entry.id}
                    className="h-10 hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-2 px-6 font-medium text-slate-900">
                      {entry.title}
                    </td>
                    <td className="py-2 px-4 text-xs text-slate-600 whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-xs shrink-0"
                          style={{ backgroundColor: cat.color }}
                          aria-hidden="true"
                        />
                        {cat.name}
                      </span>
                    </td>
                    <td className="py-2 px-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {entry.date}
                    </td>
                    <td className="py-2 px-4 text-right font-mono text-sm font-medium text-slate-900 tabular-nums whitespace-nowrap">
                      {formatMoney(entry.amount, currency)}
                    </td>
                    <td className="py-2 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(entry.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                        aria-label={`Delete ${entry.title}`}
                        title="Remove entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
