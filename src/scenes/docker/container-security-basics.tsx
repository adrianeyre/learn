import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './container-security-basics.meta';

/**
 * Docker · Container Security Basics — an image as a stack of layers with the
 * user who runs it on top. Root (big, orange, with power cubes) becomes a
 * small non-root user, the powers are dropped and a read-only box wraps the
 * container, a full base image is compared with the slim one, a baked-in
 * secret sticks out of a layer, and a scanner flags layers with known
 * vulnerabilities.
 */

const STEPS = [
  'who-runs-it',
  'choose-the-user',
  'fewer-powers',
  'small-base-image',
  'no-secrets-in-images',
  'scan-the-layers',
] as const;

/** The image's layers, bottom to top. */
const LAYERS: readonly { id: string; color: string; y: number }[] = [
  { id: 'base-layer', color: palette.slate, y: 0.25 },
  { id: 'python-layer', color: palette.teal, y: 0.7 },
  { id: 'libraries-layer', color: palette.violet, y: 1.15 },
  { id: 'app-layer', color: palette.pink, y: 1.6 },
];

const POWERS: readonly Vec3[] = [
  [-0.9, 2.3, 0],
  [0.9, 2.3, 0],
  [0, 2.3, 0.9],
  [0, 2.3, -0.9],
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const hasUser = index >= 0;
  const isRoot = index === 0;
  const hasPowers = index >= 0 && index <= 1;
  const lockedDown = index >= 2;
  const fullImage = stepId === 'small-base-image';
  const secret = stepId === 'no-secrets-in-images';
  const scanning = stepId === 'scan-the-layers';

  return (
    <>
      <Lights />
      <Floor />
      {/* The image: four layers stacked bottom to top */}
      {LAYERS.map((layer) => (
        <Block
          key={layer.id}
          position={[0, layer.y, 0]}
          size={[3, 0.4, 2.4]}
          color={layer.color}
          highlighted={highlight.has(layer.id)}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* Who runs the container: big orange root, or a small teal non-root user */}
      {hasUser ? (
        <Block
          position={isRoot ? [0, 2.4, 0] : [0, 2.1, 0]}
          size={isRoot ? [0.7, 1.2, 0.7] : [0.45, 0.6, 0.45]}
          color={isRoot ? palette.orange : palette.teal}
          highlighted={highlight.has('user')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* Root's powers (capabilities), dropped with --cap-drop ALL */}
      {hasPowers
        ? POWERS.map((position) => (
            <Block
              key={position.join(',')}
              position={position}
              size={[0.3, 0.3, 0.3]}
              color={palette.yellow}
              highlighted={highlight.has('powers')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {/* Read-only box around the running container */}
      {lockedDown ? (
        <Block
          position={[0, 1.4, 0]}
          size={[3.6, 2.8, 3]}
          color={palette.violet}
          opacity={0.22}
          highlighted={highlight.has('shell')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* The full base image, as a tall ghost tower for comparison */}
      {fullImage ? (
        <Block
          position={[-4.2, 1.8, 0]}
          size={[3, 3.6, 2.4]}
          color={palette.slate}
          opacity={0.4}
          highlighted={highlight.has('full-image')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* A secret baked into the app layer */}
      {secret ? (
        <Block
          position={[1.6, 1.6, 0.6]}
          size={[0.9, 0.2, 0.3]}
          color={palette.yellow}
          highlighted={highlight.has('secret')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* A scanner bar passing through the layers, and flags on layers with findings */}
      {scanning ? (
        <>
          <Block
            position={[0, 0.92, 0]}
            size={[3.8, 0.06, 3]}
            color={palette.violet}
            opacity={0.8}
            highlighted={highlight.has('scanner')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[1.75, 0.25, 0.8]}
            size={[0.4, 0.3, 0.1]}
            color={palette.orange}
            highlighted={highlight.has('findings')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[1.75, 1.15, 0.8]}
            size={[0.4, 0.3, 0.1]}
            color={palette.orange}
            highlighted={highlight.has('findings')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
