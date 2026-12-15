import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppData } from '../data';
import { loadAppData } from '../store/repository';

export type AppDataState = {
  // null while loading, and when loading failed.
  data: AppData | null;
  // true when loading failed: screens show an error with a retry button instead of loading forever.
  error: boolean;
  reload: () => void;
};

// Reloads everything whenever the screen gains focus, so edits made on other screens show up after navigating back.
export function useAppData(): AppDataState {
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    let active = true;
    loadAppData()
      .then((loaded) => {
        if (!active) return;
        setData(loaded);
        setError(false);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        console.warn('Hourli: could not load saved data.', reason);
        setError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useFocusEffect(load);

  const reload = useCallback(() => {
    setError(false);
    load();
  }, [load]);

  return { data: error ? null : data, error, reload };
}
