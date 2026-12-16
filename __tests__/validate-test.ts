import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { parseBudget, parseGoals, parseTransactions, parseWorkProfile, safeParse } from '../src/store/validate';

beforeEach(() => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('safeParse', () => {
  it('returns undefined for missing or corrupt JSON instead of throwing', () => {
    expect(safeParse(null)).toBeUndefined();
    expect(safeParse('{not json')).toBeUndefined();
    expect(safeParse('[1,2]')).toEqual([1, 2]);
  });
});

describe('parseWorkProfile', () => {
  it('accepts a valid profile and rejects anything else', () => {
    expect(parseWorkProfile({ salary: '2700', hours: '160' })).toEqual({ salary: '2700', hours: '160' });
    expect(parseWorkProfile({ salary: 2700, hours: '160' })).toBeNull();
    expect(parseWorkProfile(null)).toBeNull();
    expect(parseWorkProfile(undefined)).toBeNull();
  });
});

describe('parseTransactions', () => {
  const valid = { id: 'a', type: 'expense', amount: 12, categoryId: 'food', date: '2026-12-01', note: '' };

  it('keeps valid transactions and drops broken ones', () => {
    const stored = [
      valid,
      { ...valid, id: 'b', amount: 'twelve' },
      { ...valid, id: 'c', date: 'yesterday' },
      { ...valid, id: 'd', type: 'refund' },
      null,
    ];
    expect(parseTransactions(stored)).toEqual([{ ...valid, hourlyRate: null }]);
  });

  it('accepts savings deposits and keeps a recorded rate', () => {
    const deposit = { ...valid, type: 'savings', categoryId: null, hourlyRate: 16.875, goalId: 'g' };
    expect(parseTransactions([deposit])).toEqual([deposit]);
    expect(parseTransactions([{ ...valid, hourlyRate: -1 }])).toEqual([]);
  });

  it('returns an empty list when the stored value is not a list', () => {
    expect(parseTransactions({ id: 'a' })).toEqual([]);
    expect(parseTransactions(undefined)).toEqual([]);
  });
});

describe('parseBudget', () => {
  it('falls back to the defaults for missing or invalid budgets', () => {
    expect(parseBudget(undefined).categories).toHaveLength(6);
    expect(parseBudget(null)).toEqual(parseBudget(undefined));
    expect(parseBudget('budget').total).toBeNull();
  });

  it('keeps null as "use the salary" and drops invalid categories', () => {
    const budget = parseBudget({
      total: null,
      categories: [{ id: 'food', name: 'Food', limit: 200 }, { id: 'x' }],
    });
    expect(budget).toEqual({ total: null, categories: [{ id: 'food', name: 'Food', limit: 200 }] });
  });

  it('keeps a valid total', () => {
    expect(parseBudget({ total: 1500, categories: [] }).total).toBe(1500);
  });
});

describe('parseGoals', () => {
  it('keeps only valid goals', () => {
    const goal = { id: 'g', name: 'Laptop', target: 1000, saved: 250, note: '' };
    expect(parseGoals([goal, { ...goal, id: 'h', target: -5 }])).toEqual([goal]);
  });
});
