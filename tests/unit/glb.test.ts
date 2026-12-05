import { describe, expect, it } from 'vitest';
import { parseGlb } from '../../src/lib/scene/glb';

/** Builds the smallest useful GLB: one triangle mesh, with its geometry in the binary chunk. */
function triangleGlb(): ArrayBuffer {
  const positions = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]);
  const json = {
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name: 'triangle' }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    buffers: [{ byteLength: positions.byteLength }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: positions.byteLength }],
    accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0], max: [1, 1, 0] }],
  };
  const pad = (n: number) => (4 - (n % 4)) % 4;
  let jsonBytes = new TextEncoder().encode(JSON.stringify(json));
  jsonBytes = new Uint8Array([...jsonBytes, ...Array<number>(pad(jsonBytes.length)).fill(0x20)]);
  const bin = new Uint8Array(positions.buffer);
  const total = 12 + 8 + jsonBytes.length + 8 + bin.length;
  const out = new DataView(new ArrayBuffer(total));
  const bytes = new Uint8Array(out.buffer);
  out.setUint32(0, 0x46546c67, true); // "glTF"
  out.setUint32(4, 2, true); // version
  out.setUint32(8, total, true);
  out.setUint32(12, jsonBytes.length, true);
  out.setUint32(16, 0x4e4f534a, true); // "JSON"
  bytes.set(jsonBytes, 20);
  const binStart = 20 + jsonBytes.length;
  out.setUint32(binStart, bin.length, true);
  out.setUint32(binStart + 4, 0x004e4942, true); // "BIN"
  bytes.set(bin, binStart + 8);
  return out.buffer;
}

describe('GLB models', () => {
  it('parses a GLB into a Three.js scene graph', async () => {
    const scene = await parseGlb(triangleGlb());
    expect(scene.getObjectByName('triangle')).toBeDefined();
  });

  it('rejects data that is not a GLB', async () => {
    await expect(parseGlb(new TextEncoder().encode('not a model').buffer)).rejects.toThrow();
  });
});
