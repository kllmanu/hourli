import AsyncStorage from '@react-native-async-storage/async-storage';

const WORK_PROFILE_KEY = '@hourli/work-profile';

export type WorkProfile = {
  salary: string;
  hours: string;
};

function isWorkProfile(value: unknown): value is WorkProfile {
  if (!value || typeof value !== 'object') return false;
  const profile = value as Record<string, unknown>;
  return typeof profile.salary === 'string' && typeof profile.hours === 'string';
}

export async function getWorkProfile(): Promise<WorkProfile | null> {
  const stored = await AsyncStorage.getItem(WORK_PROFILE_KEY);
  if (!stored) return null;

  const parsed: unknown = JSON.parse(stored);
  return isWorkProfile(parsed) ? parsed : null;
}

export async function saveWorkProfile(profile: WorkProfile): Promise<void> {
  await AsyncStorage.setItem(WORK_PROFILE_KEY, JSON.stringify(profile));
}
