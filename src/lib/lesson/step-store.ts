/**
 * The current Step of the Lesson on this page, shared between the Step
 * navigation island and the Scene island (ADR 0006).
 */
export interface StepState {
  ids: readonly string[];
  index: number;
}

type Listener = () => void;

export interface StepStore {
  get(): StepState;
  set(state: StepState): void;
  subscribe(listener: Listener): () => void;
  /** Asks the Step navigation to show a Step, e.g. when "Read whole Lesson" moves on. */
  request(index: number): void;
  onRequest(listener: (index: number) => void): () => void;
}

export function createStepStore(initial: StepState = { ids: [], index: 0 }): StepStore {
  let state = initial;
  const listeners = new Set<Listener>();
  const requestListeners = new Set<(index: number) => void>();
  return {
    get: () => state,
    set(next) {
      if (next.index === state.index && next.ids === state.ids) return;
      state = next;
      listeners.forEach((l) => l());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    request(index) {
      requestListeners.forEach((l) => l(index));
    },
    onRequest(listener) {
      requestListeners.add(listener);
      return () => requestListeners.delete(listener);
    },
  };
}

export const stepStore = createStepStore();

const HASH_PREFIX = '#step-';

/** `#step-intro` → index of `intro`, or -1. */
export function stepIndexFromHash(hash: string, ids: readonly string[]): number {
  if (!hash.startsWith(HASH_PREFIX)) return -1;
  const id = decodeURIComponent(hash.slice(HASH_PREFIX.length));
  return ids.indexOf(id);
}

export function hashForStep(id: string): string {
  return `${HASH_PREFIX}${encodeURIComponent(id)}`;
}

export function clampStep(index: number, count: number): number {
  return Math.max(0, Math.min(count - 1, index));
}

/**
 * A Lesson's pages (ADR 0017): "About this Lesson" first, then its Steps, then the practise page with its
 * Challenges and Lesson Quiz. The first and last aren't Steps: they aren't counted in "Step 2 of 4". Their ids
 * are reserved, so no Step may use them (checked at build).
 */
export const OVERVIEW_STEP = { id: 'overview', title: 'About this Lesson' } as const;
export const PRACTISE_STEP = { id: 'practise', title: 'Practise what you’ve learnt' } as const;
export const RESERVED_STEP_IDS: readonly string[] = [OVERVIEW_STEP.id, PRACTISE_STEP.id];
