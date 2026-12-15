import { describe, expect, it } from '@jest/globals';
import {
  categoryName,
  daysLeftInMonth,
  defaultBudget,
  hourlyRateOf,
  inMonth,
  monthKey,
  sumOf,
  toAppData,
  Transaction,
} from '../src/data';

const tx = (id: string, type: Transaction['type'], amount: number, date: string): Transaction => ({
  id,
  type,
  amount,
  date,
  categoryId: type === 'income' ? null : 'food',
  note: '',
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
