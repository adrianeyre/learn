import { sceneManifest } from './manifest';
import type { SceneId } from './manifest';

/**
 * Every Scene id, with no Three.js imports, so the build-time content
 * validator can check a Lesson's `scene`. Ids come from `manifest.ts`.
 */
export const sceneIds = Object.keys(sceneManifest) as SceneId[];

export type { SceneId };
