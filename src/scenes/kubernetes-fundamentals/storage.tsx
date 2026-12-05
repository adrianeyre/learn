import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './storage.meta';

/**
 * Kubernetes Fundamentals · Storage (Volumes, PVCs) — the cluster with two
 * worker Nodes (pads). A scratch Pod on learn-worker loses a file from its
 * container but keeps one in its emptyDir tray. Then the café's claim (a
 * yellow card) is bound to a PersistentVolume (an orange slab) that the
 * standard StorageClass makes on learn-worker2; the café Pods mount the claim,
 * are replaced, and the order on the volume stays.
 */

const STEPS = [
  'files-vanish',
  'empty-dir',
  'claim-storage',
  'mount-the-claim',
  'survive-restarts',
  'where-it-lives',
  'tidy-up',
] as const;

const NODE_Z = -0.3;
const WORKER_X = -2.3;
const WORKER2_X = 2.3;
const POD_Y = 0.75;
const POD_Z = 0.3;
const POD_XS = [1.4, 3.2] as const;
const VOLUME_Z = -1.3;
const FRONT_Z = 2.3;
const CLAIM_X = WORKER2_X;
const CLASS_X = -1.6;

interface BarProps {
  y: number;
  color: string;
  highlighted?: boolean;
  reducedMotion: boolean;
}

/** A thin bar running front to back (along z) at a given x. */
function BarZ({ x, from, to, ...rest }: BarProps & { x: number; from: number; to: number }) {
  return <Block position={[x, rest.y, (from + to) / 2]} size={[0.1, 0.1, Math.abs(to - from)]} {...rest} />;
}

/** A thin bar running left to right (along x) at a given z. */
function BarX({ z, from, to, ...rest }: BarProps & { z: number; from: number; to: number }) {
  return <Block position={[(from + to) / 2, rest.y, z]} size={[Math.abs(to - from), 0.1, 0.1]} {...rest} />;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const tidy = stepId === 'tidy-up';
  const scratch = index === 0 || index === 1;
  const storageClass = index >= 2;
  const claim = index >= 2 && !tidy;
  const volume = index >= 3 && !tidy;
  const order = index >= 4 && !tidy;
  const replaced = stepId === 'survive-restarts';
  const r = { reducedMotion };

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
        {...r}
      />
      {/* Two worker Nodes: learn-worker (left) and learn-worker2 (right) */}
      <Block
        position={[WORKER_X, 0.35, NODE_Z]}
        size={[4, 0.1, 3.2]}
        color={palette.teal}
        opacity={0.8}
        highlighted={highlight.has('node-1')}
        {...r}
      />
      <Block
        position={[WORKER2_X, 0.35, NODE_Z]}
        size={[4, 0.1, 3.2]}
        color={palette.teal}
        opacity={0.8}
        highlighted={highlight.has('node-2')}
        {...r}
      />
      {scratch ? (
        <>
          {/* The scratch Pod: a see-through box holding a container and an emptyDir tray */}
          <Block
            position={[WORKER_X, 0.95, NODE_Z]}
            size={[2, 1.1, 1.4]}
            color={palette.violet}
            opacity={0.35}
            highlighted={highlight.has('scratch')}
            {...r}
          />
          <Block
            position={[WORKER_X - 0.5, 0.8, NODE_Z]}
            size={[0.7, 0.7, 0.7]}
            color={palette.pink}
            highlighted={highlight.has('container')}
            {...r}
          />
          {/* The order in /tmp: lost with the old container, so only a faded ghost in the first Step */}
          {index === 0 ? (
            <Block
              position={[WORKER_X - 0.5, 1.3, NODE_Z]}
              size={[0.5, 0.05, 0.4]}
              color={palette.orange}
              opacity={0.3}
              highlighted={highlight.has('lost-file')}
              {...r}
            />
          ) : null}
          {/* The emptyDir tray at /data, with its order still on it */}
          <Block
            position={[WORKER_X + 0.5, 0.5, NODE_Z]}
            size={[0.7, 0.15, 0.9]}
            color={palette.yellow}
            highlighted={highlight.has('empty-dir')}
            {...r}
          />
          <Block
            position={[WORKER_X + 0.5, 0.62, NODE_Z]}
            size={[0.5, 0.05, 0.6]}
            color={palette.orange}
            highlighted={highlight.has('kept-file')}
            {...r}
          />
        </>
      ) : null}
      {storageClass ? (
        /* The standard StorageClass, which makes volumes for claims */
        <Block
          position={[CLASS_X, 0.9, FRONT_Z]}
          size={[1.4, 1.2, 0.8]}
          color={palette.violet}
          highlighted={highlight.has('storage-class')}
          {...r}
        />
      ) : null}
      {claim ? (
        <>
          {/* The cafe-data claim, an upright card, and its link to the StorageClass */}
          <Block
            position={[CLAIM_X, 1.0, FRONT_Z]}
            size={[1.2, 1.4, 0.12]}
            color={palette.yellow}
            highlighted={highlight.has('claim')}
            {...r}
          />
          <BarX
            z={FRONT_Z}
            from={CLASS_X + 0.7}
            to={CLAIM_X - 0.6}
            y={0.8}
            color={palette.violet}
            highlighted={highlight.has('storage-class')}
            {...r}
          />
        </>
      ) : null}
      {volume ? (
        <>
          {/* The PersistentVolume: a folder on learn-worker2's disk */}
          <Block
            position={[WORKER2_X, 0.55, VOLUME_Z]}
            size={[1.8, 0.3, 0.8]}
            color={palette.orange}
            highlighted={highlight.has('volume')}
            {...r}
          />
          {/* The claim is bound to the volume */}
          <BarZ
            x={CLAIM_X}
            from={FRONT_Z - 0.06}
            to={VOLUME_Z + 0.4}
            y={0.45}
            color={palette.yellow}
            highlighted={highlight.has('bind')}
            {...r}
          />
          {/* Two café Pods on the same Node, each mounting the claim */}
          {POD_XS.map((x, i) => (
            <Block
              key={x}
              position={[x, POD_Y, POD_Z]}
              size={[0.7, 0.7, 0.7]}
              color={palette.pink}
              highlighted={highlight.has(`pod-${i + 1}`)}
              {...r}
            />
          ))}
          {POD_XS.map((x) => (
            <BarZ key={`mount-z-${x}`} x={x} from={POD_Z + 0.35} to={FRONT_Z} y={0.5} color={palette.pink} {...r} />
          ))}
          <BarX z={FRONT_Z} from={POD_XS[0]} to={CLAIM_X - 0.6} y={0.5} color={palette.pink} {...r} />
          <BarX z={FRONT_Z} from={CLAIM_X + 0.6} to={POD_XS[1]} y={0.5} color={palette.pink} {...r} />
        </>
      ) : null}
      {order ? (
        /* Alex's order, saved on the volume */
        <Block
          position={[WORKER2_X, 0.73, VOLUME_Z]}
          size={[0.6, 0.05, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('order')}
          {...r}
        />
      ) : null}
      {replaced
        ? /* The two deleted Pods, fallen off the front of the cluster */
          [0.8, 3.8].map((x) => (
            <Block
              key={`old-${x}`}
              position={[x, 0.35, 3.6]}
              size={[0.7, 0.7, 0.7]}
              color={palette.pink}
              opacity={0.35}
              {...r}
            />
          ))
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
