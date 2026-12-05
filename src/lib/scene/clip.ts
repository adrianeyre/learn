import type { SceneMeta, SceneStepState } from './types';

/**
 * A Scene played as a short clip ("How it fits together"): its starting state,
 * then each of its states in the order they are written, one shot each.
 */
export interface ClipFrame {
  /** The state's id, passed to the model as its step; null for the starting state. */
  id: string | null;
  state: SceneStepState;
}

export function clipFrames(meta: Pick<SceneMeta, 'initial' | 'steps'>): ClipFrame[] {
  return [{ id: null, state: meta.initial }, ...Object.entries(meta.steps).map(([id, state]) => ({ id, state }))];
}

/** How long a shot stays on screen: long enough to read its caption, 4.5–10 seconds. */
export function frameDuration(state: Pick<SceneStepState, 'description'>): number {
  return Math.round(Math.min(10_000, Math.max(4_500, 2_500 + state.description.length * 45)));
}
