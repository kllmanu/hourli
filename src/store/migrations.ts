import { hourlyRateOf } from '../data';
import { STORAGE_KEYS } from './keys';
import { parseWorkProfile, safeParse } from './validate';

export type KeyValueStore = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

// Bump this and add a migration whenever the shape of stored data changes.
export const STORAGE_VERSION = 2;

type Migration = { to: number; migrate: (store: KeyValueStore) => Promise<void> };

const MIGRATIONS: readonly Migration[] = [
  // Version 0 is data saved before versioning existed. Its shape is the same as version 1,
  // and invalid entries are filtered out on read, so only the version number is recorded.
  { to: 1, migrate: async () => {} },
  // Version 2 records the hourly rate on every transaction. Older transactions get the rate of the
  // profile saved at the time of the update: the best record there is of the rate they were made at.
  {
    to: 2,
    migrate: async (store) => {
      const transactions = safeParse(await store.getItem(STORAGE_KEYS.transactions));
      if (!Array.isArray(transactions)) return;
      const rate = hourlyRateOf(parseWorkProfile(safeParse(await store.getItem(STORAGE_KEYS.workProfile))));
      const stamped = transactions.map((item: unknown) =>
        typeof item === 'object' && item !== null && !('hourlyRate' in item) ? { ...item, hourlyRate: rate } : item,
      );
      await store.setItem(STORAGE_KEYS.transactions, JSON.stringify(stamped));
    },
  },
];

export async function migrate(store: KeyValueStore) {
  const stored = Number(await store.getItem(STORAGE_KEYS.version));
  let version = Number.isInteger(stored) && stored > 0 ? stored : 0;
  for (const step of MIGRATIONS) {
    if (step.to <= version) continue;
    await step.migrate(store);
    version = step.to;
    await store.setItem(STORAGE_KEYS.version, String(version));
  }
  return version;
}
