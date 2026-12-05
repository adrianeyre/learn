import { describe, expect, it, vi } from 'vitest';
import { createProgressStore } from '../../src/lib/progress/store';
import type { StorageLike } from '../../src/lib/progress/store';
import { migrate } from '../../src/lib/progress/migrate';
import { defaultProgress, PROGRESS_STORAGE_KEY, PROGRESS_VERSION } from '../../src/lib/progress/schema';
import {
  parseProgressFile,
  progressFileName,
  serialiseProgress,
  MAX_PROGRESS_FILE_BYTES,
} from '../../src/lib/progress/transfer';

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

const blockedStorage: StorageLike = {
  getItem: () => {
    throw new DOMException('blocked', 'SecurityError');
  },
  setItem: () => {
    throw new DOMException('blocked', 'SecurityError');
  },
  removeItem: () => {
    throw new DOMException('blocked', 'SecurityError');
  },
};

describe('Progress store', () => {
  it('starts with defaults when storage is empty', () => {
    expect(createProgressStore(memoryStorage()).get()).toEqual(defaultProgress());
  });

  it('writes under one versioned key and reads it back', () => {
    const storage = memoryStorage();
    const store = createProgressStore(storage);
    store.update((p) => ({ ...p, completedLessons: ['docker/why-containers'] }));
    const saved = JSON.parse(storage.data.get(PROGRESS_STORAGE_KEY)!);
    expect(saved.version).toBe(PROGRESS_VERSION);
    expect(createProgressStore(storage).get().completedLessons).toEqual(['docker/why-containers']);
  });

  it('notifies subscribers', () => {
    const store = createProgressStore(memoryStorage());
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.update((p) => ({ ...p, badges: ['perfect-score'] }));
    unsubscribe();
    store.update((p) => ({ ...p, badges: [] }));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('reset clears everything, including Notes, from memory and storage', () => {
    const storage = memoryStorage();
    const store = createProgressStore(storage);
    store.update((p) => ({ ...p, notes: { 'docker/why-containers': 'my note' }, badges: ['x'] }));
    store.reset();
    expect(store.get()).toEqual(defaultProgress());
    expect(storage.data.has(PROGRESS_STORAGE_KEY)).toBe(false);
  });

  it('replace swaps in loaded Progress and saves it', () => {
    const storage = memoryStorage();
    const store = createProgressStore(storage);
    store.replace({ ...defaultProgress(), badges: ['course-complete'] });
    expect(store.get().badges).toEqual(['course-complete']);
    expect(storage.data.get(PROGRESS_STORAGE_KEY)).toContain('course-complete');
  });

  it('works without errors when storage is blocked', () => {
    const store = createProgressStore(blockedStorage);
    expect(() => {
      store.update((p) => ({ ...p, completedLessons: ['a/b'] }));
      store.reset();
      store.reload();
    }).not.toThrow();
  });

  it('keeps Progress in memory when storage is blocked', () => {
    const store = createProgressStore(blockedStorage);
    store.update((p) => ({ ...p, completedLessons: ['a/b'] }));
    expect(store.get().completedLessons).toEqual(['a/b']);
  });

  it('works with no storage at all', () => {
    const store = createProgressStore(null);
    store.update((p) => ({ ...p, badges: ['x'] }));
    expect(store.get().badges).toEqual(['x']);
  });

  it('falls back to defaults when stored data is corrupt', () => {
    expect(createProgressStore(memoryStorage({ [PROGRESS_STORAGE_KEY]: '{not json' })).get()).toEqual(
      defaultProgress(),
    );
  });
});

describe('migrate', () => {
  it('returns defaults for unknown or unversioned data', () => {
    expect(migrate(null)).toEqual(defaultProgress());
    expect(migrate({ completedLessons: ['a/b'] })).toEqual(defaultProgress());
    expect(migrate({ version: PROGRESS_VERSION + 1 })).toEqual(defaultProgress());
  });

  it('keeps valid current-version data and drops wrong types', () => {
    const result = migrate({
      version: 1,
      completedLessons: ['a/b', 'a/b', 7],
      bestScores: { 'a/b': 80, bad: 'x' },
      notes: { 'a/b': 'note', bad: 1 },
      preferences: { learning: ['visual', 'telepathy'], theme: 'dark', sound: 'yes', readAloud: { rate: 3 } },
    });
    expect(result.completedLessons).toEqual(['a/b']);
    expect(result.bestScores).toEqual({ 'a/b': 80 });
    expect(result.notes).toEqual({ 'a/b': 'note' });
    expect(result.preferences.learning).toEqual(['visual']);
    expect(result.preferences.theme).toBe('dark');
    expect(result.preferences.sound).toBe(false);
    expect(result.preferences.readAloud.rate).toBe(1);
  });

  it('runs migrations in order from an older version', () => {
    const migrations = {
      1: (v: Record<string, unknown>) => ({ ...v, version: 2, badges: ['from-v1'] }),
      2: (v: Record<string, unknown>) => ({ ...v, version: 3, completedLessons: ['migrated/lesson'] }),
    };
    const result = migrate({ version: 1 }, migrations, 3);
    expect(result.badges).toEqual(['from-v1']);
    expect(result.completedLessons).toEqual(['migrated/lesson']);
  });

  it('migrates real v1 Progress to v2, keeping everything it had', () => {
    const result = migrate({
      version: 1,
      completedLessons: ['docker/why-containers'],
      passedCourseQuizzes: ['docker'],
      bestScores: { 'docker/why-containers': 80 },
      challengePoints: { 'docker/why-containers': 20 },
      badges: ['perfect-score'],
      notes: { 'docker/why-containers': 'note' },
      preferences: { sound: true, theme: 'dark' },
    });
    expect(result.version).toBe(PROGRESS_VERSION);
    expect(result.completedLessons).toEqual(['docker/why-containers']);
    expect(result.challengePoints).toEqual({ 'docker/why-containers': 20 });
    expect(result.completedCourses).toEqual([]);
    expect(result.quizPoints).toEqual({});
    expect(result.preferences.sound).toBe(true);
  });

  it('migrates v2 Progress to v3, moving the device voice name to the default voice (British male)', () => {
    const result = migrate({
      version: 2,
      completedLessons: ['docker/why-containers'],
      preferences: { welcomeSeen: true, readAloud: { rate: 1.25, voice: 'Samantha', autoRead: true } },
    });
    expect(result.version).toBe(3);
    expect(result.completedLessons).toEqual(['docker/why-containers']);
    expect(result.preferences.readAloud).toEqual({ rate: 1.25, voice: 'gb-male', autoRead: true });
  });

  it('keeps a chosen voice and drops one that is not one of the six', () => {
    expect(
      migrate({ version: 3, preferences: { readAloud: { voice: 'ie-female' } } }).preferences.readAloud.voice,
    ).toBe('ie-female');
    expect(migrate({ version: 3, preferences: { readAloud: { voice: 'Daniel' } } }).preferences.readAloud.voice).toBe(
      'gb-male',
    );
  });

  it('falls back to defaults when a migration step is missing', () => {
    expect(migrate({ version: 1, badges: ['x'] }, {}, 2)).toEqual(defaultProgress());
  });
});

describe('saving and loading a progress file', () => {
  const progress = {
    ...defaultProgress(),
    completedLessons: ['docker/why-containers'],
    notes: { 'docker/why-containers': 'Containers carry their dependencies' },
  };

  it('round-trips Progress through a file', () => {
    const result = parseProgressFile(serialiseProgress(progress, new Date('2026-12-02T10:00:00Z')));
    expect(result).toEqual({ ok: true, progress });
  });

  it('names the file with the date', () => {
    expect(progressFileName(new Date('2026-12-02T10:00:00Z'))).toBe('learn-progress-2026-12-02.json');
  });

  it('rejects files that are not JSON or not Learn progress files', () => {
    expect(parseProgressFile('not json')).toMatchObject({ ok: false });
    expect(parseProgressFile('{"hello":"world"}')).toMatchObject({ ok: false });
    expect(parseProgressFile('{"format":"learn-progress","progress":{}}')).toMatchObject({ ok: false });
  });

  it('rejects files from a newer version of Learn', () => {
    const file = JSON.stringify({ format: 'learn-progress', progress: { version: PROGRESS_VERSION + 1 } });
    expect(parseProgressFile(file)).toMatchObject({ ok: false, error: expect.stringContaining('newer version') });
  });

  it('rejects very large files', () => {
    expect(parseProgressFile(' '.repeat(MAX_PROGRESS_FILE_BYTES + 1))).toMatchObject({ ok: false });
  });

  it('cleans up damaged values in a loaded file', () => {
    const file = JSON.stringify({
      format: 'learn-progress',
      progress: { version: 1, completedLessons: ['a/b', 42], preferences: { theme: 'neon' } },
    });
    const result = parseProgressFile(file);
    expect(result.ok && result.progress.completedLessons).toEqual(['a/b']);
    expect(result.ok && result.progress.preferences.theme).toBe('system');
  });
});
