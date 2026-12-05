import { defaultProgress, PROGRESS_STORAGE_KEY } from './schema';
import type { Progress } from './schema';
import { migrate } from './migrate';

/**
 * A tiny observable Progress store backed by `localStorage` (ADR 0003).
 * Every storage access is wrapped: if storage is blocked or full, the site
 * keeps working and Progress lasts only for the current page.
 */

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

type Listener = () => void;

export interface ProgressStore {
  get(): Progress;
  update(change: (current: Progress) => Progress): void;
  /** Replaces all Progress, e.g. when loading a saved progress file. */
  replace(progress: Progress): void;
  reset(): void;
  subscribe(listener: Listener): () => void;
  /** Re-reads storage (used when another tab changes Progress). */
  reload(): void;
}

function safeStorage(): StorageLike | null {
  try {
    if (typeof window === 'undefined') return null;
    const storage = window.localStorage;
    return storage ?? null;
  } catch {
    return null;
  }
}

export function createProgressStore(storage: StorageLike | null = safeStorage()): ProgressStore {
  const listeners = new Set<Listener>();

  function read(): Progress {
    if (!storage) return defaultProgress();
    try {
      const raw = storage.getItem(PROGRESS_STORAGE_KEY);
      return raw ? migrate(JSON.parse(raw)) : defaultProgress();
    } catch {
      return defaultProgress();
    }
  }

  function write(progress: Progress): void {
    if (!storage) return;
    try {
      storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Storage blocked or full: keep Progress in memory only.
    }
  }

  let current = read();
  const emit = () => listeners.forEach((l) => l());

  return {
    get: () => current,
    update(change) {
      current = change(current);
      write(current);
      emit();
    },
    replace(progress) {
      current = progress;
      write(current);
      emit();
    },
    reset() {
      current = defaultProgress();
      if (storage) {
        try {
          storage.removeItem(PROGRESS_STORAGE_KEY);
        } catch {
          // ignore
        }
      }
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    reload() {
      current = read();
      emit();
    },
  };
}

let shared: ProgressStore | undefined;

/** The page-wide store, shared by every island. */
export function progressStore(): ProgressStore {
  if (!shared) {
    shared = createProgressStore();
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (event) => {
        if (event.key === PROGRESS_STORAGE_KEY || event.key === null) shared?.reload();
      });
    }
  }
  return shared;
}
