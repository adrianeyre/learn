import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './writing-a-dockerfile.meta';

/**
 * Docker · Writing a Dockerfile — a Dockerfile on the left gains lines Step by
 * Step, and each instruction drops a new layer onto the image stack on the
 * right. Settings (ENV, EXPOSE, USER, CMD) appear as a label, not a layer, and
 * the last Step shows the cached layers reused on a rebuild.
 */

const STEPS = [
  'what-is-a-dockerfile',
  'install-dependencies',
  'copy-the-code',
  'settings-and-start',
  'build-the-image',
  'rebuild-with-the-cache',
] as const;

const PAPER = '#ffffff';
const SETTINGS = '#a99fd6';
const STACK_X = 1;
const CARD: Vec3 = [-2.6, 1.7, 0];

/** The image's layers, bottom to top, and the Step (1-based) each appears in. */
const LAYERS = [
  { id: 'base', color: palette.slate, y: 0.3, height: 0.6, step: 1 },
  { id: 'workdir', color: palette.teal, y: 0.675, height: 0.15, step: 1 },
  { id: 'requirements', color: palette.yellow, y: 0.85, height: 0.2, step: 2 },
  { id: 'dependencies', color: palette.orange, y: 1.2, height: 0.5, step: 2 },
  { id: 'user', color: palette.pink, y: 1.55, height: 0.2, step: 3 },
  { id: 'code', color: palette.violet, y: 1.825, height: 0.35, step: 3 },
] as const;

/** One line on the Dockerfile per instruction, coloured like the layer it makes. */
const LINES = [
  { color: palette.slate, width: 1.0, step: 1 },
  { color: palette.teal, width: 1.2, step: 1 },
  { color: palette.yellow, width: 1.4, step: 2 },
  { color: palette.orange, width: 1.3, step: 2 },
  { color: palette.pink, width: 1.4, step: 3 },
  { color: palette.violet, width: 1.1, step: 3 },
  { color: SETTINGS, width: 0.9, step: 4 },
  { color: SETTINGS, width: 1.0, step: 4 },
  { color: SETTINGS, width: 0.8, step: 4 },
  { color: SETTINGS, width: 1.3, step: 4 },
] as const;

interface DropLayerProps {
  position: Vec3;
  size: Vec3;
  color: string;
  highlighted: boolean;
  reducedMotion: boolean;
  opacity?: number;
}

/** A layer that drops onto the stack when it first appears (or is simply there with reduced motion). */
function DropLayer({ position, size, color, highlighted, reducedMotion, opacity = 1 }: DropLayerProps) {
  const ref = useRef<Mesh>(null);
  const [start] = useState<Vec3>(() => (reducedMotion ? position : [position[0], position[1] + 2.5, position[2]]));
  useFrame((_, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = reducedMotion ? 1 : 1 - Math.exp(-delta * 5);
    mesh.position.x += (position[0] - mesh.position.x) * t;
    mesh.position.y += (position[1] - mesh.position.y) * t;
    mesh.position.z += (position[2] - mesh.position.z) * t;
  });
  return (
    <mesh ref={ref} position={start} castShadow>
      <boxGeometry args={[...size]} />
      <meshStandardMaterial
        color={color}
        emissive={highlighted ? '#ffe066' : '#000000'}
        emissiveIntensity={highlighted ? 0.45 : 0}
        roughness={0.55}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? 0 : STEPS.indexOf(stepId as (typeof STEPS)[number]) + 1;
  const rebuilt = stepId === 'rebuild-with-the-cache';
  const showContext = index >= 5;
  return (
    <>
      <Lights />
      <Floor />
      {/* The Dockerfile: a sheet of paper that gains a line per instruction */}
      <Block
        position={CARD}
        size={[1.8, 3.2, 0.12]}
        color={PAPER}
        highlighted={highlight.has('dockerfile')}
        reducedMotion={reducedMotion}
      />
      {LINES.filter((line) => index >= line.step).map((line, i) => (
        <Block
          key={i}
          position={[CARD[0] - 0.7 + line.width / 2, 3.0 - i * 0.28, 0.1]}
          size={[line.width, 0.14, 0.04]}
          color={line.color}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The image: one layer per instruction that changes files */}
      {LAYERS.filter((layer) => index >= layer.step).map((layer) => (
        <DropLayer
          key={layer.id === 'code' && rebuilt ? 'code-rebuilt' : layer.id}
          position={[STACK_X, layer.y, 0]}
          size={[2.4, layer.height, 1.8]}
          color={layer.color}
          highlighted={highlight.has(layer.id)}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* Settings from ENV, EXPOSE, USER and CMD: a label, not a layer */}
      {index >= 4 ? (
        <DropLayer
          position={[STACK_X + 1.9, 2.4, 0]}
          size={[0.9, 1.0, 0.08]}
          color={SETTINGS}
          highlighted={highlight.has('settings')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* The build context: the folder of files sent to Docker */}
      {showContext ? (
        <>
          <Block
            position={[CARD[0], 0.35, 2]}
            size={[1.4, 0.7, 1]}
            color={palette.slate}
            opacity={0.4}
            highlighted={highlight.has('context')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[CARD[0] - 0.3, 0.3, 2]}
            size={[0.4, 0.4, 0.4]}
            color={palette.yellow}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[CARD[0] + 0.3, 0.3, 2]}
            size={[0.4, 0.4, 0.4]}
            color={palette.violet}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* On a rebuild, the old code layer is thrown away */}
      {rebuilt ? (
        <Block
          position={[STACK_X + 2.8, 1.825, 0]}
          size={[2.4, 0.35, 1.8]}
          color={palette.violet}
          opacity={0.3}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
