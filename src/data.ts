// Domain types and pure helpers. No React and no storage access here, so everything is easy to unit-test.

export type WorkProfile = {
  salary: string;
  hours: string;
};

export type TransactionType = 'expense' | 'income';

export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string | null;
  date: string; // YYYY-MM-DD
  note: string;
};

export type Category = { id: string; name: string; limit: number };

export type Budget = {
  // Monthly spending limit in EUR. null means "use the monthly salary".
  total: number | null;
  categories: Category[];
};

export type SavingsGoal = { id: string; name: string; target: number; saved: number; note: string };

export type AppData = {
  profile: WorkProfile | null;
  transactions: Transaction[];
  budget: Budget;
  goals: SavingsGoal[];
  hourlyRate: number | null;
  // The base monthly budget in EUR: the saved total, or the salary when no total is set.
  monthlyBudget: number;
};

const DEFAULT_CATEGORIES: readonly Readonly<Category>[] = [
  { id: 'housing', name: 'Housing', limit: 0 },
  { id: 'food', name: 'Food', limit: 0 },
  { id: 'transport', name: 'Transport', limit: 0 },
  { id: 'subscriptions', name: 'Subscriptions', limit: 0 },
  { id: 'fun', name: 'Fun', limit: 0 },
  { id: 'other', name: 'Other', limit: 0 },
];

// Returns fresh copies so callers can never change the shared defaults.
export function defaultBudget(): Budget {
  return { total: null, categories: DEFAULT_CATEGORIES.map((item) => ({ ...item })) };
}

export function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function hourlyRateOf(profile: WorkProfile | null) {
  const salary = profile ? Number(profile.salary) : 0;
  const hours = profile ? Number(profile.hours) : 0;
  return salary > 0 && hours > 0 ? salary / hours : null;
}

export function toAppData(
  profile: WorkProfile | null,
  transactions: Transaction[],
  budget: Budget,
  goals: SavingsGoal[],
): AppData {
  const salary = profile ? Number(profile.salary) || 0 : 0;
  return {
    profile,
    transactions,
    budget,
    goals,
    hourlyRate: hourlyRateOf(profile),
    monthlyBudget: budget.total ?? salary,
  };
}

export function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function inMonth(transactions: Transaction[], month: Date) {
  const key = monthKey(month);
  return transactions
    .filter((item) => item.date.startsWith(key))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function sumOf(transactions: Transaction[], type: TransactionType) {
  return transactions.filter((item) => item.type === type).reduce((total, item) => total + item.amount, 0);
}

// Days left in the month including today; null when the month is not the current one.
export function daysLeftInMonth(month: Date, today = new Date()) {
  if (monthKey(today) !== monthKey(month)) return null;
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return lastDay - today.getDate() + 1;
}

export function categoryName(budget: Budget, id: string | null) {
  if (!id) return 'Income';
  return budget.categories.find((item) => item.id === id)?.name ?? 'Other';
}
