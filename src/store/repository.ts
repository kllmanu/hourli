// All persistence lives here: plain async functions, no React. Every read is validated and every
// operation runs through one queue, so read-modify-write updates cannot overwrite each other.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppData, Budget, Category, SavingsGoal, toAppData, Transaction, WorkProfile } from '../data';
import { STORAGE_KEYS } from './keys';
import { migrate } from './migrations';
import { createQueue } from './queue';
import { parseBudget, parseGoals, parseTransactions, parseWorkProfile, safeParse } from './validate';

const enqueue = createQueue();
let migrated: Promise<number> | null = null;

// Runs pending migrations once per app start, before the first read or write.
function run<T>(task: () => Promise<T>): Promise<T> {
  if (!migrated) {
    migrated = migrate(AsyncStorage);
    migrated.catch(() => {
      migrated = null; // try again on the next operation
    });
  }
  const ready = migrated;
  return enqueue(async () => {
    await ready;
    return task();
  });
}

const read = async (key: string) => safeParse(await AsyncStorage.getItem(key));
const write = (key: string, value: unknown) => AsyncStorage.setItem(key, JSON.stringify(value));

const readProfile = async () => parseWorkProfile(await read(STORAGE_KEYS.workProfile));
const readTransactions = async () => parseTransactions(await read(STORAGE_KEYS.transactions));
const readBudget = async () => parseBudget(await read(STORAGE_KEYS.budget));
const readGoals = async () => parseGoals(await read(STORAGE_KEYS.goals));

export function loadAppData(): Promise<AppData> {
  return run(async () => {
    const [profile, transactions, budget, goals] = await Promise.all([
      readProfile(),
      readTransactions(),
      readBudget(),
      readGoals(),
    ]);
    return toAppData(profile, transactions, budget, goals);
  });
}

export function getWorkProfile(): Promise<WorkProfile | null> {
  return run(readProfile);
}

export function saveWorkProfile(profile: WorkProfile): Promise<void> {
  return run(() => write(STORAGE_KEYS.workProfile, profile));
}

export function saveTransaction(transaction: Transaction): Promise<void> {
  return run(async () => {
    const transactions = await readTransactions();
    const index = transactions.findIndex((item) => item.id === transaction.id);
    if (index === -1) transactions.push(transaction);
    else transactions[index] = transaction;
    await write(STORAGE_KEYS.transactions, transactions);
  });
}

// Deleting a savings deposit also takes its amount back out of the goal.
export function deleteTransaction(id: string): Promise<void> {
  return run(async () => {
    const transactions = await readTransactions();
    const removed = transactions.find((item) => item.id === id);
    await write(
      STORAGE_KEYS.transactions,
      transactions.filter((item) => item.id !== id),
    );
    if (removed?.type === 'savings' && removed.goalId) {
      const goals = await readGoals();
      await write(
        STORAGE_KEYS.goals,
        goals.map((item) =>
          item.id === removed.goalId ? { ...item, saved: Math.max(item.saved - removed.amount, 0) } : item,
        ),
      );
    }
  });
}

export function saveBudget(budget: Budget): Promise<void> {
  return run(() => write(STORAGE_KEYS.budget, budget));
}

// Changes one category limit on the latest stored budget, leaving everything else as it is.
export function setCategoryLimit(categoryId: string, limit: number): Promise<void> {
  return run(async () => {
    const budget = await readBudget();
    const categories = budget.categories.map((item) => (item.id === categoryId ? { ...item, limit } : item));
    await write(STORAGE_KEYS.budget, { ...budget, categories });
  });
}

// Appends a category to the latest stored budget, so a new category exists before its own screen opens.
export function addCategory(category: Category): Promise<void> {
  return run(async () => {
    const budget = await readBudget();
    await write(STORAGE_KEYS.budget, { ...budget, categories: [...budget.categories, category] });
  });
}

export function addGoal(goal: SavingsGoal): Promise<void> {
  return run(async () => {
    const goals = await readGoals();
    await write(STORAGE_KEYS.goals, [...goals, goal]);
  });
}

// Records a deposit into a goal as a 'savings' transaction, so it is deducted from the monthly budget,
// and adds it to the latest stored goal amount, so concurrent deposits are never lost.
export function addSavings(deposit: Transaction & { type: 'savings'; goalId: string }): Promise<void> {
  return run(async () => {
    const [transactions, goals] = await Promise.all([readTransactions(), readGoals()]);
    if (!goals.some((item) => item.id === deposit.goalId)) throw new Error('Savings goal not found.');
    await write(STORAGE_KEYS.transactions, [...transactions, deposit]);
    await write(
      STORAGE_KEYS.goals,
      goals.map((item) => (item.id === deposit.goalId ? { ...item, saved: item.saved + deposit.amount } : item)),
    );
  });
}
