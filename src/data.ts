// Domain types and pure helpers. No React and no storage access here, so everything is easy to unit-test.

export type WorkProfile = {
  salary: string;
  hours: string;
};

// 'savings' is money put into a savings goal: it leaves the monthly budget like an expense.
export type TransactionType = 'expense' | 'income' | 'savings';

export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string | null;
  date: string; // YYYY-MM-DD
  note: string;
  // Hourly rate when the transaction was created. Its work time keeps this rate, so changing the
  // salary or work hours later does not rewrite the past. null when no work profile existed then.
  hourlyRate: number | null;
  // The savings goal a 'savings' transaction was paid into.
  goalId?: string;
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

export function sumOf(transactions: Transaction[], type: TransactionType | readonly TransactionType[]) {
  const types: readonly TransactionType[] = typeof type === 'string' ? [type] : type;
  return transactions.filter((item) => types.includes(item.type)).reduce((total, item) => total + item.amount, 0);
}

// Everything that leaves the monthly budget: expenses and money put into savings goals.
export const OUTFLOW: readonly TransactionType[] = ['expense', 'savings'];

// Work time of one transaction, at the rate it was recorded with. The current rate is only a fallback
// for transactions recorded before any work profile existed.
export function hoursOf(transaction: Transaction, currentRate: number | null) {
  const rate = transaction.hourlyRate ?? currentRate;
  return rate ? transaction.amount / rate : 0;
}

export function hoursSum(
  transactions: Transaction[],
  type: TransactionType | readonly TransactionType[],
  currentRate: number | null,
) {
  const types: readonly TransactionType[] = typeof type === 'string' ? [type] : type;
  return transactions
    .filter((item) => types.includes(item.type))
    .reduce((total, item) => total + hoursOf(item, currentRate), 0);
}

// Saved amount and work time of one goal. Deposits recorded as savings transactions keep their own
// rate; any older amount saved without a transaction is converted at the current rate.
export function goalProgress(goal: SavingsGoal, transactions: Transaction[], currentRate: number | null) {
  const deposits = transactions.filter((item) => item.type === 'savings' && item.goalId === goal.id);
  const recorded = sumOf(deposits, 'savings');
  const untracked = Math.max(goal.saved - recorded, 0);
  const savedHours = hoursSum(deposits, 'savings', currentRate) + (currentRate ? untracked / currentRate : 0);
  const leftHours = currentRate ? Math.max(goal.target - goal.saved, 0) / currentRate : 0;
  return { savedHours, leftHours };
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

// The label shown under a transaction: its category, or what kind of money it is.
export function transactionCategory(budget: Budget, transaction: Transaction) {
  if (transaction.type === 'savings') return 'Savings';
  return categoryName(budget, transaction.categoryId);
}
