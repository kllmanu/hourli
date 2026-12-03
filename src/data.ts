import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { getWorkProfile, WorkProfile } from './storage';

const TRANSACTIONS_KEY = '@hourli/transactions';
const BUDGET_KEY = '@hourli/budget';
const GOALS_KEY = '@hourli/savings-goals';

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

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'housing', name: 'Housing', limit: 0 },
  { id: 'food', name: 'Food', limit: 0 },
  { id: 'transport', name: 'Transport', limit: 0 },
  { id: 'subscriptions', name: 'Subscriptions', limit: 0 },
  { id: 'fun', name: 'Fun', limit: 0 },
  { id: 'other', name: 'Other', limit: 0 },
];

async function readJson<T>(key: string, fallback: T): Promise<T> {
  const stored = await AsyncStorage.getItem(key);
  if (!stored) return fallback;
  try {
    return JSON.parse(stored) as T;
  } catch {
    return fallback;
  }
}

export function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getTransactions() {
  return readJson<Transaction[]>(TRANSACTIONS_KEY, []);
}

export async function saveTransaction(transaction: Transaction) {
  const transactions = await getTransactions();
  const index = transactions.findIndex((item) => item.id === transaction.id);
  if (index === -1) transactions.push(transaction);
  else transactions[index] = transaction;
  await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
}

export async function deleteTransaction(id: string) {
  const transactions = await getTransactions();
  await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions.filter((item) => item.id !== id)));
}

export function getBudget() {
  return readJson<Budget>(BUDGET_KEY, { total: null, categories: DEFAULT_CATEGORIES });
}

export async function saveBudget(budget: Budget) {
  await AsyncStorage.setItem(BUDGET_KEY, JSON.stringify(budget));
}

export function getGoals() {
  return readJson<SavingsGoal[]>(GOALS_KEY, []);
}

export async function saveGoals(goals: SavingsGoal[]) {
  await AsyncStorage.setItem(GOALS_KEY, JSON.stringify(goals));
}

export type AppData = {
  profile: WorkProfile | null;
  transactions: Transaction[];
  budget: Budget;
  goals: SavingsGoal[];
  hourlyRate: number | null;
  monthlyBudget: number;
};

// Reloads everything whenever the screen gains focus, so edits made on other screens show up after navigating back.
export function useAppData() {
  const [data, setData] = useState<AppData | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([getWorkProfile(), getTransactions(), getBudget(), getGoals()])
        .then(([profile, transactions, budget, goals]) => {
          if (!active) return;
          const salary = profile ? Number(profile.salary) : 0;
          const hours = profile ? Number(profile.hours) : 0;
          setData({
            profile,
            transactions,
            budget,
            goals,
            hourlyRate: salary > 0 && hours > 0 ? salary / hours : null,
            monthlyBudget: budget.total ?? salary,
          });
        })
        .catch(() => active && setData(null));
      return () => {
        active = false;
      };
    }, []),
  );

  return data;
}

export function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function inMonth(transactions: Transaction[], month: Date) {
  const key = monthKey(month);
  return transactions.filter((item) => item.date.startsWith(key)).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function sumOf(transactions: Transaction[], type: TransactionType) {
  return transactions.filter((item) => item.type === type).reduce((total, item) => total + item.amount, 0);
}

// Days left in the month including today; null when the month is not the current one.
export function daysLeftInMonth(month: Date) {
  const today = new Date();
  if (monthKey(today) !== monthKey(month)) return null;
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return lastDay - today.getDate() + 1;
}

export function categoryName(budget: Budget, id: string | null) {
  if (!id) return 'Income';
  return budget.categories.find((item) => item.id === id)?.name ?? 'Other';
}
