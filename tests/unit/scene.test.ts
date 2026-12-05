import { describe, expect, it, vi } from 'vitest';
import { distance3, lerp3, orbit } from '../../src/lib/scene/orbit';
import type { Vec3 } from '../../src/lib/scene/orbit';
import { createCanvasLock } from '../../src/lib/scene/canvas-lock';
import { stateForStep } from '../../src/lib/scene/types';
import type { SceneDefinition } from '../../src/lib/scene/types';
import { sceneIds } from '../../src/scenes/ids';
import { sceneLoaders } from '../../src/scenes/registry';

const close = (a: Vec3, b: Vec3) => expect(distance3(a, b)).toBeLessThan(1e-9);

describe('orbit', () => {
  const target: Vec3 = [0, 0, 0];

  it('rotates around the target keeping the distance', () => {
    const next = orbit([0, 0, 10], target, { rotateLeft: Math.PI / 2 });
    close(next, [-10, 0, 0]);
  });

  it('orbits around a target that is not the origin', () => {
    const next = orbit([1, 2, 13], [1, 2, 3], { rotateLeft: Math.PI });
    close(next, [1, 2, -7]);
  });

  it('zooms by a factor within limits', () => {
    close(orbit([0, 0, 10], target, { zoom: 0.5 }), [0, 0, 5]);
    expect(distance3(orbit([0, 0, 10], target, { zoom: 0.01 }), target)).toBeCloseTo(2);
    expect(distance3(orbit([0, 0, 10], target, { zoom: 100 }), target)).toBeCloseTo(30);
  });

  it('never tilts over the top', () => {
    const next = orbit([0, 0, 10], target, { rotateUp: Math.PI });
    expect(next[1]).toBeLessThan(10);
    expect(next[1]).toBeGreaterThan(9.9);
  });

  it('interpolates between points', () => {
    close(lerp3([0, 0, 0], [2, 4, 6], 0.5), [1, 2, 3]);
  });
});

describe('canvas lock (one WebGL canvas per page)', () => {
  it('revokes the previous holder when another claims', () => {
    const lock = createCanvasLock();
    const revokeA = vi.fn();
    lock.claim('a', revokeA);
    lock.claim('b', vi.fn());
    expect(revokeA).toHaveBeenCalledOnce();
    expect(lock.holder()).toBe('b');
  });

  it('does not revoke when the holder claims again', () => {
    const lock = createCanvasLock();
    const revoke = vi.fn();
    lock.claim('a', revoke);
    lock.claim('a', revoke);
    expect(revoke).not.toHaveBeenCalled();
  });

  it('releases only for the current holder', () => {
    const lock = createCanvasLock();
    lock.claim('a', vi.fn());
    lock.release('b');
    expect(lock.holder()).toBe('a');
    lock.release('a');
    expect(lock.holder()).toBeNull();
  });
});

describe('Scene definitions', () => {
  it('every Scene id has a loader', () => {
    expect(Object.keys(sceneLoaders).sort()).toEqual([...sceneIds].sort());
  });

  it('falls back to the initial state for unknown Steps', () => {
    const scene = {
      initial: { camera: { position: [0, 0, 1], target: [0, 0, 0] }, description: 'initial' },
      steps: { a: { camera: { position: [0, 0, 2], target: [0, 0, 0] }, description: 'a' } },
    } as unknown as SceneDefinition;
    expect(stateForStep(scene, 'a').description).toBe('a');
    expect(stateForStep(scene, 'zzz').description).toBe('initial');
    expect(stateForStep(scene, null).description).toBe('initial');
  });
});
