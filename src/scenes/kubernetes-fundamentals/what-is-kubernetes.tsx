import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './what-is-kubernetes.meta';

/**
 * Kubernetes Fundamentals · What is Kubernetes? — two worker Nodes (grey
 * platforms) in front and the control plane at the back. The control plane
 * holds the desired state (three see-through cubes) and keeps the café Pods
 * on the Nodes matching it, replacing a Pod that is deleted.
 */

const STEPS = [
  'the-problem',
  'desired-state',
  'create-a-cluster',
  'run-the-cafe',
  'self-healing',
  'declarative',
  'tidy-up',
] as const;

const WORKER_X = 2.6;
const WORKER_Z = 1.2;
const CONTROL_Z = -3.2;
const POD_Y = 0.7;
const POD_SIZE: Vec3 = [0.8, 0.8, 0.8];

/** Where each café Pod sits: learn-worker on the left, learn-worker2 on the right. */
const POD_SPOTS = {
  first: [WORKER_X - 0.6, POD_Y, WORKER_Z],
  second: [-WORKER_X - 0.6, POD_Y, WORKER_Z],
  third: [WORKER_X + 0.6, POD_Y, WORKER_Z],
  replacement: [-WORKER_X + 0.6, POD_Y, WORKER_Z],
} as const satisfies Record<string, Vec3>;

/** Which café Pods are running at each Step. */
const PODS_AT: Record<string, (keyof typeof POD_SPOTS)[]> = {
  'desired-state': ['second', 'third'],
  'run-the-cafe': ['first', 'second', 'third'],
  'self-healing': ['second', 'third', 'replacement'],
  declarative: ['second', 'third', 'replacement'],
};

/** The busy cluster in the first Step: three containers per Node, one crashed. */
const BUSY_SPOTS: Vec3[] = [
  [-WORKER_X - 1.2, POD_Y, WORKER_Z],
  [-WORKER_X, POD_Y, WORKER_Z],
  [-WORKER_X + 1.2, POD_Y, WORKER_Z],
  [WORKER_X - 1.2, POD_Y, WORKER_Z],
  [WORKER_X, POD_Y, WORKER_Z],
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const busy = index === 0;
  const controlPlane = index >= 1;
  const images = index >= 2;
  const desired = index >= 1 && stepId !== 'create-a-cluster' && stepId !== 'tidy-up';
  const manifest = stepId === 'declarative';
  const pods = stepId ? (PODS_AT[stepId] ?? []) : [];

  return (
    <>
      <Lights />
      <Floor size={16} />
      {/* Two worker Nodes */}
      {[-WORKER_X, WORKER_X].map((x) => (
        <Block
          key={x}
          position={[x, 0.15, WORKER_Z]}
          size={[4.2, 0.3, 3]}
          color={palette.slate}
          highlighted={highlight.has('workers')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* A busy, unmanaged cluster: containers, and one that crashed */}
      {busy ? (
        <>
          {BUSY_SPOTS.map((spot) => (
            <Block
              key={spot.join()}
              position={spot}
              size={POD_SIZE}
              color={palette.pink}
              reducedMotion={reducedMotion}
            />
          ))}
          <Block
            position={[WORKER_X + 1.2, 0.42, WORKER_Z]}
            size={[0.8, 0.24, 0.8]}
            color={palette.slate}
            highlighted={highlight.has('crashed')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {controlPlane ? (
        <>
          {/* The control-plane Node and the control plane itself */}
          <Block
            position={[0, 0.15, CONTROL_Z]}
            size={[7, 0.3, 1.8]}
            color={palette.slate}
            highlighted={highlight.has('control-plane')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0, 0.85, CONTROL_Z - 0.2]}
            size={[1.6, 1.1, 1]}
            color={palette.violet}
            highlighted={highlight.has('control-plane')}
            reducedMotion={reducedMotion}
          />
          {/* The control plane watches both worker Nodes */}
          {[-WORKER_X, WORKER_X].map((x) => (
            <Block
              key={x}
              position={[x, 0.45, (CONTROL_Z + 0.9 + WORKER_Z - 1.5) / 2]}
              size={[0.12, 0.12, WORKER_Z - 1.5 - (CONTROL_Z + 0.9)]}
              color={palette.violet}
              highlighted={highlight.has('control-plane')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}
      {/* The desired state: three see-through café cubes beside the control plane */}
      {desired
        ? [1.4, 2, 2.6].map((x) => (
            <Block
              key={x}
              position={[x, 0.55, CONTROL_Z]}
              size={[0.45, 0.45, 0.45]}
              color={palette.pink}
              opacity={0.45}
              highlighted={highlight.has('desired')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {/* A manifest: the desired state written down */}
      {manifest ? (
        <Block
          position={[-2.2, 0.35, CONTROL_Z]}
          size={[1.3, 0.08, 1.3]}
          color={palette.yellow}
          highlighted={highlight.has('manifest')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* The learn-cafe:1.0 image loaded on each worker Node */}
      {images
        ? [-WORKER_X, WORKER_X].flatMap((x) =>
            [palette.teal, palette.violet, palette.orange].map((color, i) => (
              <Block
                key={`${x}-${color}`}
                position={[x + 1.5, 0.38 + i * 0.16, WORKER_Z - 1.05]}
                size={[0.6, 0.14, 0.5]}
                color={color}
                highlighted={highlight.has('images')}
                reducedMotion={reducedMotion}
              />
            )),
          )
        : null}
      {/* The café Pods */}
      {pods.map((name) => (
        <Block
          key={name}
          position={POD_SPOTS[name]}
          size={POD_SIZE}
          color={palette.pink}
          highlighted={highlight.has('pods') || (name === 'replacement' && highlight.has('new-pod'))}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
