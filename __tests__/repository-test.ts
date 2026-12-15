import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../src/store/keys';
import { addToGoal, loadAppData, saveTransaction, setCategoryLimit } from '../src/store/repository';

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
        saveTransaction({ id, type: 'expense', amount: 1, categoryId: 'food', date: '2026-12-01', note: '' }),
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
    await Promise.all([addToGoal('g', 10), addToGoal('g', 20)]);
    const data = await loadAppData();
    expect(data.goals[0].saved).toBe(30);
  });

  it('keeps the "use salary" total when a category limit changes', async () => {
    await setCategoryLimit('food', 200);
    const data = await loadAppData();
    expect(data.budget.total).toBeNull();
    expect(data.budget.categories.find((item) => item.id === 'food')?.limit).toBe(200);
  });
});
