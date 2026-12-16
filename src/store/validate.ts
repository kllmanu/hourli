// Runtime checks for everything read from storage. Stored data may be corrupt, hand-edited or from an
// older app version, so nothing is trusted until it has been checked here.
import { Budget, Category, defaultBudget, SavingsGoal, Transaction, WorkProfile } from '../data';

type Record_ = Record<string, unknown>;

const isObject = (value: unknown): value is Record_ =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isString = (value: unknown): value is string => typeof value === 'string';
const isAmount = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const TRANSACTION_TYPES: readonly unknown[] = ['expense', 'income', 'savings'];
const isRate = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0;

// Parses JSON without throwing: returns undefined for anything that is not valid JSON.
export function safeParse(stored: string | null): unknown {
  if (stored === null) return undefined;
  try {
    return JSON.parse(stored);
  } catch (error) {
    console.warn('Hourli: stored value is not valid JSON and was ignored.', error);
    return undefined;
  }
}

export function isWorkProfile(value: unknown): value is WorkProfile {
  return isObject(value) && isString(value.salary) && isString(value.hours);
}

export function isTransaction(value: unknown): value is Transaction {
  return (
    isObject(value) &&
    isString(value.id) &&
    TRANSACTION_TYPES.includes(value.type) &&
    isAmount(value.amount) &&
    (value.categoryId === null || isString(value.categoryId)) &&
    isString(value.date) &&
    DATE_KEY.test(value.date) &&
    isString(value.note) &&
    // Missing on transactions saved before rates were recorded; parseTransactions fills in null.
    (value.hourlyRate === undefined || value.hourlyRate === null || isRate(value.hourlyRate)) &&
    (value.goalId === undefined || isString(value.goalId))
  );
}

export function isCategory(value: unknown): value is Category {
  return isObject(value) && isString(value.id) && isString(value.name) && isAmount(value.limit);
}

export function isSavingsGoal(value: unknown): value is SavingsGoal {
  return (
    isObject(value) &&
    isString(value.id) &&
    isString(value.name) &&
    isAmount(value.target) &&
    isAmount(value.saved) &&
    isString(value.note)
  );
}

// Keeps the valid items of a stored list and drops (and reports) the rest, so one bad entry
// does not make the whole list unreadable.
function validList<T>(value: unknown, isItem: (item: unknown) => item is T, label: string): T[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    console.warn(`Hourli: stored ${label} is not a list and was ignored.`);
    return [];
  }
  const valid = value.filter(isItem);
  if (valid.length !== value.length) {
    console.warn(`Hourli: ignored ${value.length - valid.length} invalid ${label}.`);
  }
  return valid;
}

export function parseWorkProfile(value: unknown): WorkProfile | null {
  if (value === undefined) return null;
  if (isWorkProfile(value)) return { salary: value.salary, hours: value.hours };
  console.warn('Hourli: stored work profile is invalid and was ignored.');
  return null;
}

export function parseTransactions(value: unknown): Transaction[] {
  return validList(value, isTransaction, 'transactions').map((item) => ({
    ...item,
    hourlyRate: item.hourlyRate ?? null,
  }));
}

export function parseGoals(value: unknown): SavingsGoal[] {
  return validList(value, isSavingsGoal, 'savings goals');
}

export function parseBudget(value: unknown): Budget {
  if (value === undefined) return defaultBudget();
  if (!isObject(value)) {
    console.warn('Hourli: stored budget is invalid and was reset.');
    return defaultBudget();
  }
  const total = isAmount(value.total) ? value.total : null;
  const categories = Array.isArray(value.categories)
    ? validList(value.categories, isCategory, 'categories')
    : defaultBudget().categories;
  return { total, categories };
}
