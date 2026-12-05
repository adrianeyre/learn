import { useSyncExternalStore } from 'react';
import { defaultProgress } from './schema';
import type { Progress } from './schema';
import { progressStore } from './store';

const serverSnapshot = defaultProgress();

/** Reads Progress in a React island, re-rendering when it changes. */
export function useProgress(): Progress {
  const store = progressStore();
  return useSyncExternalStore(store.subscribe, store.get, () => serverSnapshot);
}
