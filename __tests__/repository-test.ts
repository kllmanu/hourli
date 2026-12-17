import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../src/store/keys';
import {
  addCategory,
  addSavings,
  deleteTransaction,
  loadAppData,
  saveTransaction,
  setCategoryLimit,
} from '../src/store/repository';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

const deposit = (id: string, amount: number) =>
  addSavings({
    id,
    type: 'savings',
    amount,
    categoryId: null,
    date: '2026-12-01',
    note: 'Laptop',
    hourlyRate: 10,
    goalId: 'g',
  });

describe('repository', () => {
  it('loads defaults when nothing is stored', async () => {
    const data = await loadAppData();
    expect(data.profile).toBeNull();
    expect(data.transactions).toEqual([]);
    expect(data.budget.total).toBeNull();
    expect(data.hourlyRate).toBeNull();
  });

  it('survives corrupt stored data', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.workProfile, '{broken');
    await AsyncStorage.setItem(STORAGE_KEYS.budget, 'null');
    await AsyncStorage.setItem(STORAGE_KEYS.transactions, '{"not":"a list"}');
    const data = await loadAppData();
    expect(data.profile).toBeNull();
    expect(data.budget.categories).toHaveLength(6);
    expect(data.transactions).toEqual([]);
  });

  it('does not lose transactions saved at the same time', async () => {
    await Promise.all(
      ['a', 'b', 'c'].map((id) =>
        saveTransaction({
          id,
          type: 'expense',
          amount: 1,
          categoryId: 'food',
          date: '2026-12-01',
          note: '',
          hourlyRate: 10,
        }),
      ),
    );
    const data = await loadAppData();
    expect(data.transactions.map((item) => item.id).sort()).toEqual(['a', 'b', 'c']);
  });

  it('adds concurrent deposits to the same goal', async () => {
    await AsyncStorage.setItem(
      STORAGE_KEYS.goals,
      JSON.stringify([{ id: 'g', name: 'Laptop', target: 1000, saved: 0, note: '' }]),
    );
    await Promise.all([deposit('d1', 10), deposit('d2', 20)]);
    const data = await loadAppData();
    expect(data.goals[0].saved).toBe(30);
  });

  it('records a deposit as a savings transaction and takes it back out on delete', async () => {
    await AsyncStorage.setItem(
      STORAGE_KEYS.goals,
      JSON.stringify([{ id: 'g', name: 'Laptop', target: 1000, saved: 100, note: '' }]),
    );
    await deposit('d1', 40);
    let data = await loadAppData();
    expect(data.transactions).toEqual([expect.objectContaining({ id: 'd1', type: 'savings', goalId: 'g' })]);
    expect(data.goals[0].saved).toBe(140);

    await deleteTransaction('d1');
    data = await loadAppData();
    expect(data.transactions).toEqual([]);
    expect(data.goals[0].saved).toBe(100);
  });

  it('refuses a deposit into a goal that does not exist', async () => {
    await expect(deposit('d1', 10)).rejects.toThrow('Savings goal not found.');
    expect((await loadAppData()).transactions).toEqual([]);
  });

  it('keeps the "use salary" total when a category limit changes', async () => {
    await setCategoryLimit('food', 200);
    const data = await loadAppData();
    expect(data.budget.total).toBeNull();
    expect(data.budget.categories.find((item) => item.id === 'food')?.limit).toBe(200);
  });

  it('adds a category without touching existing limits', async () => {
    await Promise.all([setCategoryLimit('food', 150), addCategory({ id: 'pets', name: 'Pets', limit: 0 })]);
    const { budget } = await loadAppData();
    expect(budget.categories.find((item) => item.id === 'food')?.limit).toBe(150);
    expect(budget.categories.at(-1)).toEqual({ id: 'pets', name: 'Pets', limit: 0 });
  });
});
