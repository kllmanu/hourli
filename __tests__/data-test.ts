import { describe, expect, it } from '@jest/globals';
import {
  categoryName,
  daysLeftInMonth,
  defaultBudget,
  goalProgress,
  hourlyRateOf,
  hoursOf,
  hoursSum,
  inMonth,
  monthKey,
  OUTFLOW,
  sumOf,
  toAppData,
  Transaction,
  transactionCategory,
} from '../src/data';

const tx = (id: string, type: Transaction['type'], amount: number, date: string): Transaction => ({
  id,
  type,
  amount,
  date,
  categoryId: type === 'expense' ? 'food' : null,
  note: '',
  hourlyRate: 10,
});

describe('data helpers', () => {
  const transactions = [
    tx('a', 'expense', 10, '2026-12-01'),
    tx('b', 'expense', 5, '2026-12-14'),
    tx('c', 'income', 300, '2026-12-10'),
    tx('d', 'expense', 99, '2026-11-30'),
  ];

  it('builds month keys', () => {
    expect(monthKey(new Date(2026, 0, 31))).toBe('2026-01');
  });

  it('filters a month and sorts newest first', () => {
    expect(inMonth(transactions, new Date(2026, 11, 1)).map((item) => item.id)).toEqual(['b', 'c', 'a']);
  });

  it('sums by type', () => {
    const december = inMonth(transactions, new Date(2026, 11, 1));
    expect(sumOf(december, 'expense')).toBe(15);
    expect(sumOf(december, 'income')).toBe(300);
  });

  it('deducts savings with expenses as outflow', () => {
    const december = [...transactions, tx('s', 'savings', 50, '2026-12-05')];
    expect(sumOf(december, OUTFLOW)).toBe(164);
  });

  it('keeps the rate a transaction was recorded with', () => {
    const old = { ...tx('o', 'expense', 100, '2026-12-01'), hourlyRate: 20 };
    expect(hoursOf(old, 25)).toBe(5);
    expect(hoursOf({ ...old, hourlyRate: null }, 25)).toBe(4);
    expect(hoursOf({ ...old, hourlyRate: null }, null)).toBe(0);
    expect(hoursSum([old, { ...old, hourlyRate: 10 }], 'expense', 25)).toBe(15);
  });

  it('counts goal hours from its deposits and the rest at the current rate', () => {
    const goal = { id: 'g', name: 'Laptop', target: 1000, saved: 300, note: '' };
    const deposit = { ...tx('s', 'savings', 200, '2026-12-05'), hourlyRate: 20, goalId: 'g' };
    // 200 at 20 / h = 10 h, plus 100 saved before deposits were recorded at 25 / h = 4 h.
    expect(goalProgress(goal, [deposit], 25)).toEqual({ savedHours: 14, leftHours: 28 });
  });

  it('labels savings deposits', () => {
    expect(transactionCategory(defaultBudget(), tx('s', 'savings', 1, '2026-12-01'))).toBe('Savings');
  });

  it('counts the days left including today, only for the current month', () => {
    const today = new Date(2026, 11, 15);
    expect(daysLeftInMonth(new Date(2026, 11, 1), today)).toBe(17);
    expect(daysLeftInMonth(new Date(2026, 10, 1), today)).toBeNull();
  });

  it('names categories, with Income for null', () => {
    const budget = defaultBudget();
    expect(categoryName(budget, 'food')).toBe('Food');
    expect(categoryName(budget, null)).toBe('Income');
    expect(categoryName(budget, 'missing')).toBe('Other');
  });

  it('returns fresh copies of the default budget', () => {
    const first = defaultBudget();
    first.categories[0].limit = 500;
    expect(defaultBudget().categories[0].limit).toBe(0);
  });

  it('computes the hourly rate only for positive salary and hours', () => {
    expect(hourlyRateOf({ salary: '2700', hours: '160' })).toBe(16.875);
    expect(hourlyRateOf({ salary: '2700', hours: '0' })).toBeNull();
    expect(hourlyRateOf(null)).toBeNull();
  });

  it('uses the salary as monthly budget while the budget total is null', () => {
    const profile = { salary: '2700', hours: '160' };
    expect(toAppData(profile, [], { total: null, categories: [] }, []).monthlyBudget).toBe(2700);
    expect(toAppData(profile, [], { total: 2000, categories: [] }, []).monthlyBudget).toBe(2000);
  });
});
