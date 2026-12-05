import type { Group } from 'three';

/**
 * Loads a GLB model (ADR 0005: the exception, ≤ 2 MB each, enforced at
 * build). The loader is imported only when a Scene actually uses a model, so
 * code-built Scenes never download it.
 */
export async function parseGlb(data: ArrayBuffer): Promise<Group> {
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
  const loader = new GLTFLoader();
  const gltf = await loader.parseAsync(data, '');
  return gltf.scene;
}

export async function loadGlb(url: string, signal?: AbortSignal): Promise<Group> {
  const response = await fetch(url, signal ? { signal } : {});
  if (!response.ok) throw new Error(`Couldn’t load model ${url} (${response.status})`);
  return parseGlb(await response.arrayBuffer());
}
