import type { ComponentType } from 'react';
import type { Vec3 } from './orbit';

/**
 * How authors define a Scene in code (ADR 0005). A Scene is a React Three
 * Fiber model built from primitives, plus one state per Step and any Hotspots.
 */

export interface SceneStepState {
  camera: { position: Vec3; target: Vec3 };
  /** Ids of objects to highlight in this Step. */
  highlight?: readonly string[];
  /** Plain-text description of what the Scene shows in this Step (announced on Step change). */
  description: string;
  /** The Step's key term, labelled in the Scene for Visual Learners (PRD §8.4), e.g. "Container". */
  keyTerm?: string;
}

export interface HotspotDefinition {
  id: string;
  /** Short name, used as the Hotspot button's accessible name. */
  label: string;
  explanation: string;
  position: Vec3;
}

export interface SceneModelProps {
  /** Id of the current Step, or `null` before Steps are known. */
  stepId: string | null;
  highlight: ReadonlySet<string>;
  /** When true, jump straight to end states instead of animating. */
  reducedMotion: boolean;
}

/**
 * A static picture of the Scene, shown when WebGL is unavailable (PRD §5.4)
 * and reused as a diagram by Cheatsheets (ADR 0005, ADR 0009).
 */
export interface SceneFallback {
  /** Path to an image in `public/`, e.g. `/scenes/docker-why-containers.svg`. */
  image: string;
  /** Alt text describing the picture. */
  alt: string;
}

/**
 * Everything about a Scene except its 3D model: plain data with no Three.js
 * imports, so the build-time validator can check it (PRD §13.1). Kept in a
 * `<name>.meta.ts` file next to the Scene and listed in `src/scenes/manifest.ts`.
 */
export interface SceneMeta {
  title: string;
  fallback: SceneFallback;
  /** State used before any Step is active. */
  initial: SceneStepState;
  /** Step id → Scene state. Every Step of a Lesson using the Scene needs one. */
  steps: Readonly<Record<string, SceneStepState>>;
  hotspots: readonly HotspotDefinition[];
}

export interface SceneDefinition extends SceneMeta {
  Model: ComponentType<SceneModelProps>;
}

export function defineSceneMeta<T extends SceneMeta>(meta: T): T {
  return meta;
}

export function defineScene(scene: SceneDefinition): SceneDefinition {
  return scene;
}

export function stateForStep(scene: Pick<SceneMeta, 'steps' | 'initial'>, stepId: string | null): SceneStepState {
  return (stepId !== null ? scene.steps[stepId] : undefined) ?? scene.initial;
}
