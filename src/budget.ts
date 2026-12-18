export type CategoryId = 'food' | 'commute' | 'supplies' | 'fun' | 'savings';

export type CurrencyCode = 'USD' | 'INR' | 'GBP' | 'EUR';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  decimals: number;
  quickAllowances: number[];
  defaultAllowance: number;
  tightFoodDailyThreshold: number;
  defaultGoalTarget: number;
  sampleExpenses: Array<{
    category: CategoryId;
    title: string;
    amount: number;
    dayOffset: number;
  }>;
}

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  examples: string;
  color: string;
  trackBg: string;
  badgeText: string;
}

export interface PresetPlan {
  id: string;
  name: string;
  summary: string;
  percentages: Record<CategoryId, number>;
}

export interface ExpenseEntry {
  id: string;
  category: CategoryId;
  title: string;
  amount: number;
  date: string; // YYYY-MM-DD
}

export const CATEGORY_ORDER: CategoryId[] = [
  'food',
  'commute',
  'supplies',
  'fun',
  'savings',
];

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  food: {
    id: 'food',
    name: 'Food',
    shortName: 'Food',
    description: 'Campus meals, groceries, coffee & quick snacks',
    examples: 'Cafeteria lunch, groceries, tea/coffee',
    color: '#D97706',
    trackBg: 'bg-amber-600',
    badgeText: 'text-amber-700',
  },
  commute: {
    id: 'commute',
    name: 'Commute',
    shortName: 'Commute',
    description: 'Bus or metro passes, fuel & late-night rideshares',
    examples: 'Monthly transit pass, bike fuel, cab',
    color: '#2563EB',
    trackBg: 'bg-blue-600',
    badgeText: 'text-blue-700',
  },
  supplies: {
    id: 'supplies',
    name: 'College Supplies',
    shortName: 'Supplies',
    description: 'Textbooks, lab printouts, stationery & software',
    examples: 'Course reader, printing, notebooks',
    color: '#6D28D9',
    trackBg: 'bg-violet-700',
    badgeText: 'text-violet-700',
  },
  fun: {
    id: 'fun',
    name: 'Fun',
    shortName: 'Fun',
    description: 'Weekend outings, movies, hobbies & subscriptions',
    examples: 'Cinema, streaming, dinner with friends',
    color: '#E11D48',
    trackBg: 'bg-rose-600',
    badgeText: 'text-rose-700',
  },
  savings: {
    id: 'savings',
    name: 'Savings',
    shortName: 'Savings',
    description: 'Emergency cushion & long-term personal goals',
    examples: 'Rainy-day fund, laptop or travel fund',
    color: '#059669',
    trackBg: 'bg-emerald-600',
    badgeText: 'text-emerald-700',
  },
};

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: {
    code: 'USD',
    symbol: '$',
    label: 'USD ($)',
    decimals: 2,
    quickAllowances: [300, 500, 800, 1200],
    defaultAllowance: 500,
    tightFoodDailyThreshold: 5,
    defaultGoalTarget: 1000,
    sampleExpenses: [
      { category: 'commute', title: 'Monthly Student Metro Pass', amount: 65, dayOffset: 0 },
      { category: 'food', title: 'Trader Joe’s Weekly Groceries', amount: 48.5, dayOffset: 1 },
      { category: 'supplies', title: 'Organic Chem Lab Notebook & Pens', amount: 24, dayOffset: 2 },
      { category: 'food', title: 'Campus Dining & Iced Latte', amount: 14.25, dayOffset: 3 },
      { category: 'fun', title: 'Friday Indie Cinema Ticket', amount: 16.5, dayOffset: 4 },
      { category: 'savings', title: 'Auto-Transfer to High-Yield Buffer', amount: 100, dayOffset: 0 },
    ],
  },
  INR: {
    code: 'INR',
    symbol: '₹',
    label: 'INR (₹)',
    decimals: 0,
    quickAllowances: [3000, 5000, 8000, 12000],
    defaultAllowance: 6000,
    tightFoodDailyThreshold: 90,
    defaultGoalTarget: 15000,
    sampleExpenses: [
      { category: 'commute', title: 'Monthly Metro Student Pass', amount: 850, dayOffset: 0 },
      { category: 'food', title: 'Campus Canteen & Evening Chai', amount: 340, dayOffset: 1 },
      { category: 'supplies', title: 'Spiral Binding & Lab Printouts', amount: 280, dayOffset: 2 },
      { category: 'food', title: 'Quick Fruit & Snack Stock-up', amount: 420, dayOffset: 3 },
      { category: 'fun', title: 'Weekend Movie & Pizza Split', amount: 550, dayOffset: 4 },
      { category: 'savings', title: 'Emergency UPI Vault Transfer', amount: 1200, dayOffset: 0 },
    ],
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    label: 'GBP (£)',
    decimals: 2,
    quickAllowances: [250, 400, 650, 950],
    defaultAllowance: 400,
    tightFoodDailyThreshold: 4.5,
    defaultGoalTarget: 800,
    sampleExpenses: [
      { category: 'commute', title: 'Student Railcard & Bus Top-up', amount: 52, dayOffset: 0 },
      { category: 'food', title: 'Aldi Weekly Shop', amount: 38.4, dayOffset: 1 },
      { category: 'supplies', title: 'Course Reader & Library Print Credits', amount: 18, dayOffset: 2 },
      { category: 'food', title: 'Union Meal Deal & Flat White', amount: 8.75, dayOffset: 3 },
      { category: 'fun', title: 'Society Social & Cinema', amount: 15, dayOffset: 4 },
      { category: 'savings', title: 'Monzo Savings Pot Transfer', amount: 80, dayOffset: 0 },
    ],
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    label: 'EUR (€)',
    decimals: 2,
    quickAllowances: [300, 450, 700, 1000],
    defaultAllowance: 450,
    tightFoodDailyThreshold: 5,
    defaultGoalTarget: 900,
    sampleExpenses: [
      { category: 'commute', title: 'Monthly Semester Transit Top-up', amount: 49, dayOffset: 0 },
      { category: 'food', title: 'Lidl Weekly Groceries', amount: 41.2, dayOffset: 1 },
      { category: 'supplies', title: 'Drafting Pad & Lab Manual', amount: 22, dayOffset: 2 },
      { category: 'food', title: 'Mensa Lunch & Espresso', amount: 11.5, dayOffset: 3 },
      { category: 'fun', title: 'Museum Pass & Gelato', amount: 14, dayOffset: 4 },
      { category: 'savings', title: 'Monthly Reserve Pocket', amount: 90, dayOffset: 0 },
    ],
  },
};

export const PRESET_PLANS: PresetPlan[] = [
  {
    id: 'balanced',
    name: 'Balanced Campus',
    summary: 'Steady daily meals, transit, supplies & 20% savings.',
    percentages: {
      food: 35,
      commute: 15,
      supplies: 15,
      fun: 15,
      savings: 20,
    },
  },
  {
    id: 'commuter',
    name: 'Commuter Saver',
    summary: 'Higher transit reserve for off-campus travel.',
    percentages: {
      food: 30,
      commute: 25,
      supplies: 12,
      fun: 10,
      savings: 23,
    },
  },
  {
    id: 'hostel',
    name: 'Dorm / Hostel',
    summary: 'Low transit overhead with extra room for meals & outings.',
    percentages: {
      food: 40,
      commute: 8,
      supplies: 15,
      fun: 17,
      savings: 20,
    },
  },
  {
    id: 'exam',
    name: 'Exam Crunch',
    summary: 'Heavy textbook, printing & study-fuel budget.',
    percentages: {
      food: 35,
      commute: 12,
      supplies: 28,
      fun: 5,
      savings: 20,
    },
  },
];

export function formatMoney(
  amount: number,
  currency: CurrencyConfig,
  opts?: { forceDecimals?: boolean }
): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const decimals = opts?.forceDecimals ? 2 : currency.decimals;
  const locale = currency.code === 'INR' ? 'en-IN' : 'en-US';
  const formatted = Math.abs(safe).toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${safe < 0 ? '-' : ''}${currency.symbol}${formatted}`;
}

export function roundToTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Rebalances unlocked categories cleanly so the sum of percentages is always 100.0%
 * (stored to 0.1% precision).
 */
export function rebalancePercentages(
  current: Record<CategoryId, number>,
  locks: Record<CategoryId, boolean>,
  targetId: CategoryId,
  rawNewPct: number
): Record<CategoryId, number> {
  const otherLockedSum = CATEGORY_ORDER.reduce((sum, id) => {
    if (id !== targetId && locks[id]) {
      return sum + current[id];
    }
    return sum;
  }, 0);

  const maxAllowed = Math.max(0, roundToTenth(100 - otherLockedSum));
  const clampedTarget = Math.min(maxAllowed, Math.max(0, roundToTenth(rawNewPct)));

  const unlockedOthers = CATEGORY_ORDER.filter(
    (id) => id !== targetId && !locks[id]
  );

  // If no other unlocked categories exist, target absorbs all remaining capacity
  if (unlockedOthers.length === 0) {
    return {
      ...current,
      [targetId]: maxAllowed,
    };
  }

  const remainingTenths = Math.max(
    0,
    Math.round((100 - otherLockedSum - clampedTarget) * 10)
  );

  const otherCurrentSum = unlockedOthers.reduce((s, id) => s + current[id], 0);

  // Largest remainder apportionment in tenths of a percent (integer math -> exact 1000 tenths)
  const rawShares = unlockedOthers.map((id) => {
    const weight =
      otherCurrentSum > 0
        ? current[id] / otherCurrentSum
        : 1 / unlockedOthers.length;
    const exact = remainingTenths * weight;
    const floored = Math.floor(exact);
    return {
      id,
      floored,
      remainder: exact - floored,
    };
  });

  const flooredSum = rawShares.reduce((s, item) => s + item.floored, 0);
  let deficit = remainingTenths - flooredSum;

  const sortedByRemainder = [...rawShares].sort(
    (a, b) => b.remainder - a.remainder
  );
  for (let i = 0; i < sortedByRemainder.length && deficit > 0; i++) {
    sortedByRemainder[i].floored += 1;
    deficit -= 1;
  }

  const next: Record<CategoryId, number> = {
    ...current,
    [targetId]: clampedTarget,
  };
  for (const item of rawShares) {
    next[item.id] = item.floored / 10;
  }

  return next;
}

/**
 * Normalizes an arbitrary percentage map to sum to exactly 100.0%
 * while respecting locked categories when possible.
 */
export function normalizeToHundred(
  current: Record<CategoryId, number>,
  locks: Record<CategoryId, boolean>
): Record<CategoryId, number> {
  const lockedIds = CATEGORY_ORDER.filter((id) => locks[id]);
  const unlockedIds = CATEGORY_ORDER.filter((id) => !locks[id]);
  const poolIds = unlockedIds.length > 0 ? unlockedIds : CATEGORY_ORDER;

  const fixedSum =
    unlockedIds.length > 0
      ? lockedIds.reduce((sum, id) => sum + current[id], 0)
      : 0;

  const targetTenths = Math.max(0, Math.round((100 - fixedSum) * 10));
  const poolSum = poolIds.reduce((sum, id) => sum + Math.max(0, current[id]), 0);

  const shares = poolIds.map((id) => {
    const weight = poolSum > 0 ? Math.max(0, current[id]) / poolSum : 1 / poolIds.length;
    const exact = targetTenths * weight;
    const floored = Math.floor(exact);
    return { id, floored, remainder: exact - floored };
  });

  let deficit = targetTenths - shares.reduce((s, x) => s + x.floored, 0);
  const byRem = [...shares].sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; i < byRem.length && deficit > 0; i++) {
    byRem[i].floored += 1;
    deficit -= 1;
  }

  const next = { ...current };
  for (const s of shares) {
    next[s.id] = s.floored / 10;
  }
  return next;
}

/**
 * Computes exact currency amounts from percentages using largest-remainder apportionment
 * at the currency's minor unit (cents or whole rupees) so allocated buckets add up cleanly.
 */
export function calculateAmounts(
  allowance: number,
  percentages: Record<CategoryId, number>,
  decimals: number
): Record<CategoryId, number> {
  const safeAllowance = Math.max(0, Number.isFinite(allowance) ? allowance : 0);
  const factor = Math.pow(10, decimals);
  const totalPct = CATEGORY_ORDER.reduce((s, id) => s + percentages[id], 0);

  // If totalPct is ~100%, apportion exact total minor units so sum matches allowance exactly
  if (Math.abs(totalPct - 100) < 0.05) {
    const totalUnits = Math.round(safeAllowance * factor);
    const shares = CATEGORY_ORDER.map((id) => {
      const exact = totalUnits * (percentages[id] / 100);
      const floored = Math.floor(exact);
      return { id, floored, remainder: exact - floored };
    });

    let deficit = totalUnits - shares.reduce((s, x) => s + x.floored, 0);
    const byRem = [...shares].sort((a, b) => b.remainder - a.remainder);
    for (let i = 0; i < byRem.length && deficit > 0; i++) {
      byRem[i].floored += 1;
      deficit -= 1;
    }

    const result = {} as Record<CategoryId, number>;
    for (const s of shares) {
      result[s.id] = s.floored / factor;
    }
    return result;
  }

  // In manual mode when total != 100%, calculate each category independently
  const result = {} as Record<CategoryId, number>;
  for (const id of CATEGORY_ORDER) {
    result[id] = Math.round(safeAllowance * (percentages[id] / 100) * factor) / factor;
  }
  return result;
}

export interface RealityObservation {
  id: string;
  severity: 'good' | 'caution' | 'warning';
  label: string;
  message: string;
}

export function evaluateBudgetHealth(params: {
  allowance: number;
  percentages: Record<CategoryId, number>;
  amounts: Record<CategoryId, number>;
  spentByCategory: Record<CategoryId, number>;
  currency: CurrencyConfig;
  daysInMonth: number;
}): RealityObservation[] {
  const { allowance, percentages, amounts, spentByCategory, currency, daysInMonth } = params;
  const notes: RealityObservation[] = [];
  const totalPct = roundToTenth(
    CATEGORY_ORDER.reduce((sum, id) => sum + percentages[id], 0)
  );

  if (allowance <= 0) {
    return [
      {
        id: 'zero-allowance',
        severity: 'caution',
        label: 'Allowance Needed',
        message: 'Enter your monthly pocket money above to calculate daily and category targets.',
      },
    ];
  }

  if (totalPct > 100.05) {
    notes.push({
      id: 'over-allocated',
      severity: 'warning',
      label: 'Over-allocated',
      message: `Your split totals ${totalPct.toFixed(1)}% (${formatMoney(
        (allowance * totalPct) / 100,
        currency
      )}). Reduce a category or rebalance to 100%.`,
    });
  } else if (totalPct < 99.95) {
    notes.push({
      id: 'unallocated',
      severity: 'caution',
      label: 'Unallocated Buffer',
      message: `${(100 - totalPct).toFixed(1)}% (${formatMoney(
        allowance - (allowance * totalPct) / 100,
        currency
      )}) is unassigned. Consider routing it to Savings.`,
    });
  }

  const dailyFood = amounts.food / daysInMonth;
  if (percentages.food > 0 && dailyFood < currency.tightFoodDailyThreshold) {
    notes.push({
      id: 'tight-food',
      severity: 'caution',
      label: 'Tight Food Daily Cap',
      message: `Food works out to ${formatMoney(dailyFood, currency)}/day. Batch cooking or a meal plan may be needed.`,
    });
  }

  if (percentages.savings < 10) {
    notes.push({
      id: 'low-savings',
      severity: 'warning',
      label: 'Thin Savings Cushion',
      message: `Savings is at ${percentages.savings.toFixed(1)}%. Keeping at least 10–20% protects against surprise college fees or repairs.`,
    });
  } else if (percentages.savings >= 20 && totalPct <= 100.05) {
    notes.push({
      id: 'strong-savings',
      severity: 'good',
      label: 'Strong Reserve Rate',
      message: `Saving ${percentages.savings.toFixed(1)}% builds ${formatMoney(
        amounts.savings * 12,
        currency
      )} over a full 12-month academic year.`,
    });
  }

  const essentialsPct = percentages.food + percentages.commute + percentages.supplies;
  if (essentialsPct > 85) {
    notes.push({
      id: 'high-essentials',
      severity: 'caution',
      label: 'Essentials Heavy',
      message: `Food, commute, and supplies take ${essentialsPct.toFixed(0)}% of your allowance, leaving minimal room for unexpected costs.`,
    });
  }

  for (const id of CATEGORY_ORDER) {
    if (id === 'savings') continue;
    const spent = spentByCategory[id];
    const cap = amounts[id];
    if (spent > cap && cap > 0) {
      notes.push({
        id: `overspent-${id}`,
        severity: 'warning',
        label: `${CATEGORIES[id].name} Over Cap`,
        message: `Logged spending in ${CATEGORIES[id].name} (${formatMoney(
          spent,
          currency
        )}) exceeds your ${formatMoney(cap, currency)} monthly limit.`,
      });
    }
  }

  if (notes.length === 0) {
    notes.push({
      id: 'balanced-ok',
      severity: 'good',
      label: 'Realistic Balance',
      message: `Your essentials (${essentialsPct.toFixed(0)}%), discretionary fun (${percentages.fun.toFixed(0)}%), and savings (${percentages.savings.toFixed(0)}%) are well-proportioned.`,
    });
  }

  return notes.slice(0, 4);
}
