import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, Color } from 'three';
import type { DirectionalLight, Mesh, MeshPhysicalMaterial } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Vec3 } from '../../lib/scene/orbit';

/**
 * Building blocks for code-built Scenes (ADR 0005). Objects animate towards
 * their `position` each frame, or jump there when `reducedMotion` is set.
 *
 * The look is a soft "studio" render: bevelled blocks with a light clear coat,
 * lit by an image-based environment (see SceneCanvas), a key light with
 * soft shadows and a floor that fades into the backdrop.
 */

export const palette = {
  violet: '#7c5cff',
  orange: '#ff8a3d',
  teal: '#1fb5a5',
  pink: '#ff5d8f',
  yellow: '#ffc93c',
  slate: '#5b6478',
  floor: '#e6e1f3',
} as const;

const HIGHLIGHT_EMISSIVE = '#ffd34d';

/** Bevel radius for a block: small and even, but never more than its thinnest side allows. */
export function bevelFor(size: Vec3): number {
  const thinnest = Math.min(...size);
  return Math.max(0.005, Math.min(0.06, thinnest * 0.2));
}

/** Shared geometries, one per size, so 500+ Blocks don't each build their own. */
const geometries = new Map<string, RoundedBoxGeometry>();
function roundedBox(size: Vec3): RoundedBoxGeometry {
  const key = size.map((n) => n.toFixed(4)).join('x');
  let geometry = geometries.get(key);
  if (!geometry) {
    geometry = new RoundedBoxGeometry(size[0], size[1], size[2], 4, bevelFor(size));
    geometries.set(key, geometry);
  }
  return geometry;
}

export interface BlockProps {
  position: Vec3;
  size?: Vec3;
  color: string;
  highlighted?: boolean;
  reducedMotion: boolean;
  /** 0–1; below 1 the block is see-through, like tinted glass. */
  opacity?: number;
}

export function Block({
  position,
  size = [1, 1, 1],
  color,
  highlighted = false,
  reducedMotion,
  opacity = 1,
}: BlockProps) {
  const ref = useRef<Mesh>(null);
  const material = useRef<MeshPhysicalMaterial>(null);
  const geometry = roundedBox(size);
  const glass = opacity < 1;

  useFrame(({ clock }, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = reducedMotion ? 1 : 1 - Math.exp(-delta * 5);
    mesh.position.x += (position[0] - mesh.position.x) * t;
    mesh.position.y += (position[1] - mesh.position.y) * t;
    mesh.position.z += (position[2] - mesh.position.z) * t;
    // A gentle glow that breathes while highlighted (steady under reduced motion).
    const m = material.current;
    if (m) {
      const goal = highlighted ? (reducedMotion ? 0.4 : 0.32 + 0.12 * Math.sin(clock.elapsedTime * 3)) : 0;
      m.emissiveIntensity += (goal - m.emissiveIntensity) * (reducedMotion ? 1 : Math.min(1, delta * 8));
    }
  });

  return (
    <mesh
      ref={ref}
      position={[...position]}
      geometry={geometry}
      castShadow={!glass}
      receiveShadow={!glass}
      renderOrder={glass ? 1 : 0}
    >
      <meshPhysicalMaterial
        ref={material}
        color={color}
        emissive={HIGHLIGHT_EMISSIVE}
        emissiveIntensity={highlighted ? 0.4 : 0}
        roughness={glass ? 0.35 : 0.62}
        metalness={0}
        clearcoat={glass ? 0.5 : 0}
        clearcoatRoughness={glass ? 0.3 : 0}
        specularIntensity={glass ? 0.6 : 0.3}
        transparent={glass}
        opacity={glass ? Math.min(1, opacity + 0.05) : 1}
        depthWrite={!glass}
      />
    </mesh>
  );
}

/** A soft round mask (opaque centre, transparent rim) so the floor fades into the backdrop. Built once, then shared. */
let fade: CanvasTexture | null | undefined;
function fadeTexture(): CanvasTexture | null {
  if (fade !== undefined) return fade;
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.55, '#ffffff');
  g.addColorStop(1, '#000000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  fade = new CanvasTexture(canvas);
  return fade;
}

export function Floor({ size = 14 }: { size?: number }) {
  const alphaMap = fadeTexture();
  // Wider than the stage so its soft edge sits outside where the action is.
  const radius = (size / 2) * 1.8;
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <mesh position={[0, 0, -0.012]}>
        <circleGeometry args={[radius, 96]} />
        <meshStandardMaterial
          color={palette.floor}
          roughness={0.95}
          metalness={0}
          alphaMap={alphaMap}
          transparent={alphaMap !== null}
          depthWrite={false}
        />
      </mesh>
      {/* Shadow catcher: only the shadows, at a set strength, so objects sit firmly on the floor. */}
      <mesh position={[0, 0, -0.008]} receiveShadow>
        <circleGeometry args={[radius, 96]} />
        <shadowMaterial color="#2a2140" opacity={0.28} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

/** Three-point studio lighting; the environment (SceneCanvas) adds soft reflections. */
export function Lights() {
  const key = useRef<DirectionalLight>(null);
  useEffect(() => {
    const light = key.current;
    if (!light) return;
    const cam = light.shadow.camera;
    cam.left = cam.bottom = -12;
    cam.right = cam.top = 12;
    cam.near = 1;
    cam.far = 45;
    cam.updateProjectionMatrix();
  }, []);
  return (
    <>
      <hemisphereLight args={[new Color('#ffffff'), new Color('#d9d0ee'), 0.45]} />
      <directionalLight
        ref={key}
        position={[7, 13, 8]}
        intensity={2.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-radius={5}
      />
      {/* Cool fill from the other side and a rim light from behind for separation. */}
      <directionalLight position={[-8, 5, 4]} intensity={0.45} color="#dfe6ff" />
      <directionalLight position={[0, 6, -10]} intensity={0.7} color="#fff3e6" />
    </>
  );
}
