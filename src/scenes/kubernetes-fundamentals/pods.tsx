import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './pods.meta';

/**
 * Kubernetes Fundamentals · Pods — a worker Node holding a Pod drawn as a
 * see-through capsule. The café container gets logs, a port forward from your
 * computer and labels; the bare Pod is deleted; then a wider Pod holds the café
 * and a checker sidecar sharing localhost and an emptyDir volume.
 */

const STEPS = [
  'write-a-pod',
  'look-inside',
  'reach-the-pod',
  'labels',
  'lifecycle',
  'two-containers',
  'tidy-up',
] as const;

const CAPSULE_Y = 1.1;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const singlePod = index >= 0 && index <= 3;
  const logs = index >= 1 && index <= 3;
  const forwarding = stepId === 'reach-the-pod';
  const labelled = stepId === 'labels';
  const twoContainers = stepId === 'two-containers';
  const lit = (id: string) => highlight.has(id);

  return (
    <>
      <Lights />
      <Floor />
      {/* A worker Node */}
      <Block
        position={[0, 0.15, 0]}
        size={[6, 0.3, 4]}
        color={palette.slate}
        highlighted={lit('node')}
        reducedMotion={reducedMotion}
      />
      {/* The single café Pod */}
      {singlePod ? (
        <>
          <Block
            position={[0, CAPSULE_Y, 0]}
            size={[3, 1.6, 2.4]}
            color={palette.violet}
            opacity={0.3}
            highlighted={lit('pod')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0, 0.9, 0]}
            size={[1, 1, 1]}
            color={palette.pink}
            highlighted={lit('cafe')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* The café's logs: a stack of thin sheets */}
      {logs
        ? [0.45, 0.6, 0.75].map((y) => (
            <Block
              key={y}
              position={[1, y, 0]}
              size={[0.6, 0.08, 0.8]}
              color={palette.yellow}
              highlighted={lit('logs')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {/* Your computer and the port forward into the café */}
      {forwarding ? (
        <>
          <Block
            position={[0, 0.25, 3.4]}
            size={[1.4, 0.5, 0.9]}
            color={palette.slate}
            highlighted={lit('laptop')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0, 0.6, 1.72]}
            size={[0.12, 0.12, 2.45]}
            color={palette.yellow}
            highlighted={lit('tunnel')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* Labels: tags on top of the Pod */}
      {labelled ? (
        <>
          <Block
            position={[-0.5, 2, 0]}
            size={[0.7, 0.1, 0.4]}
            color={palette.orange}
            highlighted={lit('label-tag')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0.5, 2, 0]}
            size={[0.7, 0.1, 0.4]}
            color={palette.orange}
            highlighted={lit('label-tag-2')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* The two-container Pod: café and checker share localhost and a volume */}
      {twoContainers ? (
        <>
          <Block
            position={[0, CAPSULE_Y, 0]}
            size={[4.2, 1.6, 2.6]}
            color={palette.violet}
            opacity={0.3}
            highlighted={lit('pod')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0, 0.35, 0]}
            size={[3.6, 0.1, 2]}
            color={palette.teal}
            highlighted={lit('volume')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[-1, 0.9, 0]}
            size={[1, 1, 1]}
            color={palette.pink}
            highlighted={lit('cafe')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[1, 0.8, 0]}
            size={[0.8, 0.8, 0.8]}
            color={palette.yellow}
            highlighted={lit('checker')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0.05, 0.9, 0]}
            size={[0.9, 0.12, 0.12]}
            color={palette.violet}
            highlighted={lit('localhost-link')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
