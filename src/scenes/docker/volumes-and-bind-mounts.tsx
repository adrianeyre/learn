import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './volumes-and-bind-mounts.meta';

/**
 * Docker · Volumes & Bind Mounts — a café container whose order is lost with
 * its writable layer, then kept in a volume (a drum) that outlives the
 * container, then piped to a folder on your computer by a bind mount.
 */

const HIGHLIGHT_EMISSIVE = '#ffe066';

const CONTAINER: Vec3 = [0, 0.8, 0];
const GHOST: Vec3 = [0, 0.8, -3];
const VOLUME: Vec3 = [2.8, 0.6, 0];
const LAPTOP: Vec3 = [-3.5, 0.25, 0];
const FOLDER: Vec3 = [-3.5, 0.75, 0];
const TMPFS: Vec3 = [0, 0.5, -1.9];

interface CylinderProps {
  position: Vec3;
  radius: number;
  length: number;
  color: string;
  highlighted: boolean;
  reducedMotion: boolean;
  /** Lie along the x axis (a pipe) instead of standing upright (a drum). */
  sideways?: boolean;
}

/** A drum or pipe that glides to its position, or jumps there with reduced motion. */
function Cylinder({ position, radius, length, color, highlighted, reducedMotion, sideways = false }: CylinderProps) {
  const ref = useRef<Mesh>(null);
  useFrame((_, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = reducedMotion ? 1 : 1 - Math.exp(-delta * 5);
    mesh.position.x += (position[0] - mesh.position.x) * t;
    mesh.position.y += (position[1] - mesh.position.y) * t;
    mesh.position.z += (position[2] - mesh.position.z) * t;
  });
  return (
    <mesh ref={ref} position={[...position]} rotation={[0, 0, sideways ? Math.PI / 2 : 0]} castShadow>
      <cylinderGeometry args={[radius, radius, length, 32]} />
      <meshStandardMaterial
        color={color}
        emissive={highlighted ? HIGHLIGHT_EMISSIVE : '#000000'}
        emissiveIntensity={highlighted ? 0.45 : 0}
        roughness={0.5}
      />
    </mesh>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const removed = stepId === 'data-disappears';
  const containerGone = stepId === 'manage-volumes';
  const showVolume = stepId !== null && stepId !== 'data-disappears';
  const volumePipe = stepId === 'named-volume' || stepId === 'which-to-use';
  const bindPipe = stepId === 'bind-mount' || stepId === 'read-only' || stepId === 'which-to-use';
  const readOnly = stepId === 'read-only';
  const tmpfs = stepId === 'which-to-use';

  // Where the order (orders.json) is kept in each Step.
  let order: Vec3 = [CONTAINER[0], 1.9, CONTAINER[2]];
  if (removed) order = [GHOST[0], 1.9, GHOST[2]];
  else if (stepId === 'named-volume' || stepId === 'manage-volumes' || stepId === 'which-to-use')
    order = [VOLUME[0], 1.36, VOLUME[2]];
  else if (stepId === 'bind-mount' || stepId === 'read-only') order = [FOLDER[0], 1.2, FOLDER[2]];
  const orderInLayer = stepId === null;

  return (
    <>
      <Lights />
      <Floor />

      {/* Your computer, with a data folder on it */}
      <Block position={LAPTOP} size={[2.4, 0.5, 1.8]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={FOLDER}
        size={[1.1, 0.5, 0.9]}
        color={palette.yellow}
        highlighted={highlight.has('host-folder')}
        reducedMotion={reducedMotion}
      />

      {/* The old, removed container fading away at the back */}
      {removed ? (
        <>
          <Block
            position={GHOST}
            size={[1.4, 1.6, 1.4]}
            color={palette.pink}
            opacity={0.15}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[GHOST[0], 1.68, GHOST[2]]}
            size={[1.4, 0.15, 1.4]}
            color={palette.yellow}
            opacity={0.4}
            highlighted={highlight.has('writable-layer')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* The café container: the app inside, its writable layer on top */}
      {containerGone ? null : (
        <>
          <Block
            position={[CONTAINER[0], 0.35, CONTAINER[2]]}
            size={[0.6, 0.5, 0.6]}
            color={palette.violet}
            reducedMotion={reducedMotion}
          />
          <Block
            position={CONTAINER}
            size={[1.4, 1.6, 1.4]}
            color={palette.pink}
            opacity={0.35}
            highlighted={highlight.has('container')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[CONTAINER[0], 1.68, CONTAINER[2]]}
            size={[1.4, 0.15, 1.4]}
            color={palette.yellow}
            opacity={0.8}
            highlighted={highlight.has('writable-layer') && !removed}
            reducedMotion={reducedMotion}
          />
        </>
      )}

      {/* The order (orders.json) moves to wherever it is stored */}
      <Block
        position={order}
        size={[0.4, 0.3, 0.4]}
        color={palette.orange}
        opacity={removed ? 0.4 : 1}
        highlighted={highlight.has('order') || (orderInLayer && highlight.has('writable-layer'))}
        reducedMotion={reducedMotion}
      />

      {/* The named volume and the pipe that mounts it */}
      {showVolume ? (
        <Cylinder
          position={VOLUME}
          radius={0.7}
          length={1.2}
          color={palette.teal}
          highlighted={highlight.has('volume')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {volumePipe ? (
        <Cylinder
          position={[1.4, 0.8, 0]}
          radius={0.15}
          length={1.4}
          color={palette.teal}
          highlighted={highlight.has('volume')}
          reducedMotion={reducedMotion}
          sideways
        />
      ) : null}

      {/* The bind mount: a pipe to the folder on your computer */}
      {bindPipe ? (
        <Cylinder
          position={[-1.825, 0.8, 0]}
          radius={0.15}
          length={2.25}
          color={palette.slate}
          highlighted={highlight.has('bind-mount')}
          reducedMotion={reducedMotion}
          sideways
        />
      ) : null}
      {readOnly ? (
        <Block
          position={[-1.825, 0.8, 0]}
          size={[0.35, 0.6, 0.6]}
          color={palette.violet}
          highlighted={highlight.has('read-only')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* A tmpfs mount: short-lived storage in memory */}
      {tmpfs ? (
        <Block
          position={TMPFS}
          size={[1.2, 0.6, 0.8]}
          color={palette.violet}
          opacity={0.45}
          highlighted={highlight.has('tmpfs')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
