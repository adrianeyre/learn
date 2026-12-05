import { migrate } from './migrate';
import { PROGRESS_VERSION } from './schema';
import type { Progress } from './schema';

/**
 * Saving Progress to a file and loading it back, so a Learner can keep a
 * backup or move their Progress to another browser or device. The file holds
 * the same versioned Progress that lives in localStorage, so files from older
 * versions are migrated on load exactly like stored Progress.
 */

export const PROGRESS_FILE_FORMAT = 'learn-progress';

export interface ProgressFile {
  format: typeof PROGRESS_FILE_FORMAT;
  exportedAt: string;
  progress: Progress;
}

export type LoadResult = { ok: true; progress: Progress } | { ok: false; error: string };

/** Largest file accepted, to avoid freezing the page on a wrong, huge file. */
export const MAX_PROGRESS_FILE_BYTES = 1_000_000;

export function serialiseProgress(progress: Progress, now: Date = new Date()): string {
  const file: ProgressFile = { format: PROGRESS_FILE_FORMAT, exportedAt: now.toISOString(), progress };
  return `${JSON.stringify(file, null, 2)}\n`;
}

export function progressFileName(now: Date = new Date()): string {
  return `learn-progress-${now.toISOString().slice(0, 10)}.json`;
}

export function parseProgressFile(text: string): LoadResult {
  if (text.length > MAX_PROGRESS_FILE_BYTES) {
    return { ok: false, error: 'That file is too big to be a Learn progress file.' };
  }
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'That file isn’t a Learn progress file (it isn’t valid JSON).' };
  }
  const file = data as Partial<ProgressFile> | null;
  if (!file || typeof file !== 'object' || file.format !== PROGRESS_FILE_FORMAT || !file.progress) {
    return { ok: false, error: 'That file isn’t a Learn progress file.' };
  }
  const raw = file.progress as unknown as { version?: unknown };
  if (typeof raw.version !== 'number') {
    return { ok: false, error: 'That progress file is missing its version, so it can’t be loaded.' };
  }
  if (raw.version > PROGRESS_VERSION) {
    return {
      ok: false,
      error: 'That progress file was saved by a newer version of Learn. Reload the page and try again.',
    };
  }
  return { ok: true, progress: migrate(raw) };
}
