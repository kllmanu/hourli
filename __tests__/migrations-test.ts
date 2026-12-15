import { describe, expect, it, jest } from '@jest/globals';
import { STORAGE_KEYS } from '../src/store/keys';
import { KeyValueStore, migrate, STORAGE_VERSION } from '../src/store/migrations';

function memoryStore(initial: Record<string, string> = {}): KeyValueStore & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: async (key) => data[key] ?? null,
    setItem: async (key, value) => {
      data[key] = value;
    },
  };
}

describe('migrate', () => {
  it('brings unversioned data to the current version', async () => {
    const store = memoryStore({ [STORAGE_KEYS.transactions]: '[]' });
    await expect(migrate(store)).resolves.toBe(STORAGE_VERSION);
    expect(store.data[STORAGE_KEYS.version]).toBe(String(STORAGE_VERSION));
    expect(store.data[STORAGE_KEYS.transactions]).toBe('[]');
  });

  it('leaves data that is already current alone', async () => {
    const store = memoryStore({ [STORAGE_KEYS.version]: String(STORAGE_VERSION) });
    const setItem = jest.spyOn(store, 'setItem');
    await migrate(store);
    expect(setItem).not.toHaveBeenCalled();
  });
});
