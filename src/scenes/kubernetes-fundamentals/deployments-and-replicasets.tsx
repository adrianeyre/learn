import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './deployments-and-replicasets.meta';

/**
 * Kubernetes Fundamentals · Deployments & ReplicaSets — the cafe Deployment
 * (a board at the back) linked to ReplicaSets (flat pads) that hold Pods
 * (cubes). A Pod is replaced, the ReplicaSet scales to five and back, then a
 * rolling update fills a second ReplicaSet and a rollback empties it again.
 */

const STEPS = [
  'why-deployments',
  'three-layers',
  'self-healing',
  'scale',
  'rolling-update',
  'roll-back',
  'tidy-up',
] as const;

const OLD_X = -2.2;
const NEW_X = 2.2;
const PAD_Z = 0.4;
const PAD_Y = 0.35;
const DEPLOY_Z = -2.2;

/** Pod spots on a ReplicaSet pad, relative to its centre: three in front, two behind. */
const SPOTS: readonly [number, number][] = [
  [-1.1, 0.5],
  [0, 0.5],
  [1.1, 0.5],
  [-0.55, -0.5],
  [0.55, -0.5],
];

function spot(padX: number, i: number): Vec3 {
  const [dx, dz] = SPOTS[i]!;
  return [padX + dx, 0.75, PAD_Z + dz];
}

/** A flat pad standing for one ReplicaSet. */
function ReplicaSetPad({
  x,
  color,
  highlighted,
  reducedMotion,
}: {
  x: number;
  color: string;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  return (
    <Block
      position={[x, PAD_Y, PAD_Z]}
      size={[3.6, 0.1, 2.4]}
      color={color}
      opacity={0.8}
      highlighted={highlighted}
      reducedMotion={reducedMotion}
    />
  );
}

/** A bar from the Deployment board to the back edge of a ReplicaSet pad. */
function Link({ x, highlighted, reducedMotion }: { x: number; highlighted: boolean; reducedMotion: boolean }) {
  const back = PAD_Z - 1.2;
  const front = DEPLOY_Z + 0.2;
  return (
    <Block
      position={[x, 0.6, (back + front) / 2]}
      size={[0.14, 0.14, back - front]}
      color={palette.violet}
      highlighted={highlighted}
      reducedMotion={reducedMotion}
    />
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const tidy = stepId === 'tidy-up';
  const running = index >= 0 && !tidy;
  const healed = stepId === 'self-healing';
  const scaled = stepId === 'scale';
  const rolledOut = stepId === 'rolling-update';
  const newRs = index >= 4 && !tidy;
  const oldPods = running && !rolledOut ? (scaled ? 5 : 3) : 0;
  const newPods = rolledOut ? 3 : 0;

  return (
    <>
      <Lights />
      <Floor />
      {/* The learn cluster */}
      <Block
        position={[0, 0.15, 0]}
        size={[10, 0.3, 6]}
        color={palette.slate}
        highlighted={highlight.has('cluster')}
        reducedMotion={reducedMotion}
      />
      {running ? (
        <>
          {/* The cafe Deployment */}
          <Block
            position={[0, 1.2, DEPLOY_Z]}
            size={[6, 1.6, 0.4]}
            color={palette.violet}
            highlighted={highlight.has('deployment')}
            reducedMotion={reducedMotion}
          />
          {/* The first ReplicaSet, with its link */}
          <ReplicaSetPad
            x={OLD_X}
            color={palette.teal}
            highlighted={highlight.has('old-rs')}
            reducedMotion={reducedMotion}
          />
          <Link x={OLD_X} highlighted={highlight.has('old-link')} reducedMotion={reducedMotion} />
        </>
      ) : null}
      {/* The second ReplicaSet, made by the rolling update */}
      {newRs ? (
        <>
          <ReplicaSetPad
            x={NEW_X}
            color={palette.orange}
            highlighted={highlight.has('new-rs')}
            reducedMotion={reducedMotion}
          />
          <Link x={NEW_X} highlighted={highlight.has('new-link')} reducedMotion={reducedMotion} />
        </>
      ) : null}
      {/* Pods of the first ReplicaSet */}
      {Array.from({ length: oldPods }, (_, i) => (
        <Block
          key={`old-${i}`}
          position={spot(OLD_X, i)}
          size={[0.7, 0.7, 0.7]}
          color={palette.pink}
          highlighted={(healed && i === 0 && highlight.has('replacement')) || (i >= 3 && highlight.has('extra-pods'))}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The deleted Pod, fallen off its ReplicaSet */}
      {healed ? (
        <Block
          position={[OLD_X - 1.4, 0.35, 3.6]}
          size={[0.7, 0.7, 0.7]}
          color={palette.pink}
          opacity={0.35}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* Pods of the second ReplicaSet */}
      {Array.from({ length: newPods }, (_, i) => (
        <Block
          key={`new-${i}`}
          position={spot(NEW_X, i)}
          size={[0.7, 0.7, 0.7]}
          color={palette.yellow}
          highlighted={highlight.has('new-pods')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
