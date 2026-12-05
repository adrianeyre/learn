import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './images-and-layers.meta';

/**
 * Docker · Images & Layers — an image as a stack of see-through layers. The
 * stack splits apart, loses and gains layers, shares its base with a second
 * image, and finally gains a thin writable layer for a running container.
 */

const HIGHLIGHT_EMISSIVE = '#ffe066';
const THICKNESS = 0.4;
const WIDTH = 3;
const DEPTH = 2;

interface SlabProps {
  position: Vec3;
  size: Vec3;
  color: string;
  highlighted: boolean;
  reducedMotion: boolean;
  opacity?: number;
  /** How far above its position the slab starts when it first appears (animated only). */
  dropFrom?: number;
}

/** A box that animates both its position and its size, or jumps there with reduced motion. */
function Slab({ position, size, color, highlighted, reducedMotion, opacity = 0.75, dropFrom = 0 }: SlabProps) {
  const ref = useRef<Mesh>(null);
  const start: Vec3 = reducedMotion ? position : [position[0], position[1] + dropFrom, position[2]];
  useFrame((_, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = reducedMotion ? 1 : 1 - Math.exp(-delta * 5);
    mesh.position.x += (position[0] - mesh.position.x) * t;
    mesh.position.y += (position[1] - mesh.position.y) * t;
    mesh.position.z += (position[2] - mesh.position.z) * t;
    mesh.scale.x += (size[0] - mesh.scale.x) * t;
    mesh.scale.y += (size[1] - mesh.scale.y) * t;
    mesh.scale.z += (size[2] - mesh.scale.z) * t;
  });
  return (
    <mesh ref={ref} position={[...start]} scale={[...size]} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={color}
        emissive={highlighted ? HIGHLIGHT_EMISSIVE : '#000000'}
        emissiveIntensity={highlighted ? 0.45 : 0}
        roughness={0.55}
        transparent={opacity < 1}
        opacity={opacity}
        depthWrite={opacity >= 1}
      />
    </mesh>
  );
}

const LAYERS = [
  { id: 'os', color: palette.slate },
  { id: 'python', color: palette.teal },
  { id: 'deps', color: palette.orange },
  { id: 'app', color: palette.violet },
] as const;

/** Centre height of layer `i` in a tight stack, or pulled apart when `exploded`. */
function layerY(i: number, exploded = false): number {
  return THICKNESS / 2 + 0.02 + i * (exploded ? 0.9 : THICKNESS + 0.04);
}

/** A small copy of the image inside a see-through container shell. */
function MiniContainer({ x, highlighted, reducedMotion }: { x: number; highlighted: boolean; reducedMotion: boolean }) {
  return (
    <>
      {LAYERS.map((layer, i) => (
        <Slab
          key={layer.id}
          position={[x, 0.12 + i * 0.22, 0]}
          size={[0.9, 0.2, 0.9]}
          color={layer.color}
          highlighted={false}
          reducedMotion={reducedMotion}
          opacity={1}
        />
      ))}
      <Slab
        position={[x, 0.65, 0]}
        size={[1.4, 1.3, 1.4]}
        color={palette.pink}
        opacity={0.3}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const split = stepId === 'image-vs-container';
  const exploded = stepId === 'layers';
  const pulledOnly = stepId === 'pull-and-tags';
  const shared = stepId === 'shared-and-cached';
  const running = stepId === 'writable-layer';
  const stackX = split ? -2 : 0;
  const imageLit = highlight.has('image');

  return (
    <>
      <Lights />
      <Floor />
      {/* The image: a stack of read-only layers */}
      {LAYERS.map((layer, i) => {
        const isBase = i < 2;
        if (pulledOnly && !isBase) return null;
        const x = shared && !isBase ? -1.4 : stackX;
        const width = shared ? (isBase ? 5.6 : 2.4) : WIDTH;
        return (
          <Slab
            key={layer.id}
            position={[x, layerY(i, exploded), 0]}
            size={[width, THICKNESS, DEPTH]}
            color={layer.color}
            highlighted={imageLit || highlight.has(layer.id)}
            reducedMotion={reducedMotion}
            dropFrom={isBase ? 0 : 3}
          />
        );
      })}
      {/* The tag of the pulled Python image */}
      {pulledOnly ? (
        <Slab
          position={[2, 0.5, 0]}
          size={[0.8, 0.45, 0.12]}
          color={palette.yellow}
          opacity={1}
          highlighted={highlight.has('tag')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* A second image sharing the same base layers */}
      {shared
        ? [2, 3].map((i) => (
            <Slab
              key={`other-${i}`}
              position={[1.4, layerY(i), 0]}
              size={[2.4, THICKNESS, DEPTH]}
              color={palette.yellow}
              highlighted={false}
              reducedMotion={reducedMotion}
              dropFrom={3}
            />
          ))
        : null}
      {/* Two containers started from the one image */}
      {split ? (
        <>
          <MiniContainer x={1.6} highlighted={highlight.has('containers')} reducedMotion={reducedMotion} />
          <MiniContainer x={3.6} highlighted={highlight.has('containers')} reducedMotion={reducedMotion} />
        </>
      ) : null}
      {/* The container's thin writable layer, holding a saved orders file */}
      {running ? (
        <>
          <Slab
            position={[0, layerY(3) + THICKNESS / 2 + 0.09, 0]}
            size={[WIDTH, 0.14, DEPTH]}
            color={palette.pink}
            opacity={0.6}
            highlighted={highlight.has('writable')}
            reducedMotion={reducedMotion}
            dropFrom={2}
          />
          <Slab
            position={[0.6, layerY(3) + THICKNESS / 2 + 0.31, 0.2]}
            size={[0.3, 0.3, 0.3]}
            color={palette.yellow}
            opacity={1}
            highlighted={highlight.has('writable')}
            reducedMotion={reducedMotion}
            dropFrom={2}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
