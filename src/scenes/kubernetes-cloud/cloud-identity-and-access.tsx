import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './cloud-identity-and-access.meta';

/**
 * Kubernetes in the Cloud · Cloud Identity & Access — three columns, one per
 * provider (GKE on the left, EKS in the middle, AKS on the right). In each, a
 * Pod and its ServiceAccount card stand on a cluster at the front, a violet
 * cloud identity sits in the middle and a yellow bucket at the back. A teal
 * line maps the ServiceAccount to the identity; an orange role binding lets
 * the identity read the bucket. The first Step shows the old way instead: a
 * key in a Secret with a line straight to the bucket.
 */

const STEPS = [
  'trouble-with-keys',
  'swap-tokens',
  'create-cluster-and-bucket',
  'no-access-yet',
  'grant-access',
  'read-the-specials',
  'eks-and-aks',
  'clean-up',
] as const;

const CLUSTER_Z = 1.3;
const IDENTITY_Z = -0.6;
const BUCKET_Z = -2.6;

type Provider = 'gke' | 'eks' | 'aks';

interface ColumnState {
  cluster: 'none' | 'faint' | 'solid';
  pod: boolean;
  key: boolean;
  serviceAccount: boolean;
  identity: boolean;
  barrier: boolean;
  binding: boolean;
  bucket: boolean;
  file: boolean;
}

const EMPTY: ColumnState = {
  cluster: 'none',
  pod: false,
  key: false,
  serviceAccount: false,
  identity: false,
  barrier: false,
  binding: false,
  bucket: false,
  file: false,
};

function columnState(provider: Provider, index: number): ColumnState {
  const isGke = provider === 'gke';
  const mapped = { ...EMPTY, cluster: 'solid', pod: true, serviceAccount: true, identity: true } as const;
  switch (index) {
    case 0: // trouble-with-keys: the old way, on the first cluster only
      return isGke
        ? { ...EMPTY, cluster: 'solid', pod: true, key: true, bucket: true }
        : { ...EMPTY, cluster: 'faint' };
    case 1: // swap-tokens: every provider maps a ServiceAccount to a cloud identity
      return mapped;
    case 2: // create-cluster-and-bucket
      return isGke ? { ...EMPTY, cluster: 'solid', bucket: true } : { ...EMPTY, cluster: 'faint' };
    case 3: // no-access-yet
      return isGke ? { ...mapped, bucket: true, barrier: true } : { ...EMPTY, cluster: 'faint' };
    case 4: // grant-access
      return isGke ? { ...mapped, bucket: true, binding: true } : { ...EMPTY, cluster: 'faint' };
    case 5: // read-the-specials
      return isGke ? { ...mapped, bucket: true, binding: true, file: true } : { ...EMPTY, cluster: 'faint' };
    case 6: // eks-and-aks: the same idea everywhere
      return { ...mapped, bucket: true, binding: true, file: isGke };
    case 7: // clean-up
      return EMPTY;
    default: // before any Step
      return { ...EMPTY, cluster: 'faint' };
  }
}

interface LineProps {
  highlighted: boolean;
  reducedMotion: boolean;
  color: string;
  y: number;
}

/** A thin bar running front to back (along z) at a given x. */
function LineZ({ x, from, to, ...rest }: LineProps & { x: number; from: number; to: number }) {
  return (
    <Block
      position={[x, rest.y, (from + to) / 2]}
      size={[0.1, 0.1, Math.abs(to - from)]}
      color={rest.color}
      highlighted={rest.highlighted}
      reducedMotion={rest.reducedMotion}
    />
  );
}

function Column({
  provider,
  x,
  state,
  highlight,
  reducedMotion,
}: {
  provider: Provider;
  x: number;
  state: ColumnState;
  highlight: ReadonlySet<string>;
  reducedMotion: boolean;
}) {
  const r = { reducedMotion };
  const id = (part: string) => highlight.has(`${provider}-${part}`);
  return (
    <>
      {state.cluster !== 'none' ? (
        <Block
          position={[x, 0.15, CLUSTER_Z]}
          size={[3, 0.3, 2.2]}
          color={palette.slate}
          opacity={state.cluster === 'faint' ? 0.4 : 1}
          highlighted={id('cluster')}
          {...r}
        />
      ) : null}
      {state.pod ? (
        <Block
          position={[x - 0.7, 0.75, CLUSTER_Z]}
          size={[0.9, 0.9, 0.9]}
          color={palette.pink}
          highlighted={id('pod')}
          {...r}
        />
      ) : null}
      {state.file ? (
        <Block
          position={[x - 0.7, 1.24, CLUSTER_Z]}
          size={[0.5, 0.06, 0.6]}
          color="#ffffff"
          highlighted={id('file')}
          {...r}
        />
      ) : null}
      {state.key ? (
        <>
          {/* The old way: a Secret card holding a long-lived key, wired straight to the bucket */}
          <Block
            position={[x + 0.4, 0.9, CLUSTER_Z]}
            size={[0.8, 1, 0.1]}
            color={palette.yellow}
            highlighted={highlight.has('secret')}
            {...r}
          />
          <Block
            position={[x + 0.4, 0.85, CLUSTER_Z + 0.09]}
            size={[0.4, 0.18, 0.08]}
            color={palette.slate}
            highlighted={highlight.has('key')}
            {...r}
          />
          <LineZ
            x={x + 0.4}
            from={CLUSTER_Z - 0.05}
            to={BUCKET_Z + 0.6}
            y={0.4}
            color={palette.yellow}
            highlighted={highlight.has('key')}
            {...r}
          />
        </>
      ) : null}
      {state.serviceAccount ? (
        <Block
          position={[x + 0.4, 0.9, CLUSTER_Z]}
          size={[0.8, 1, 0.1]}
          color={palette.teal}
          highlighted={id('sa')}
          {...r}
        />
      ) : null}
      {state.identity ? (
        <>
          <Block
            position={[x, 0.75, IDENTITY_Z]}
            size={[0.9, 0.9, 0.9]}
            color={palette.violet}
            highlighted={id('identity')}
            {...r}
          />
          {/* The ServiceAccount's token, swapped for the cloud identity */}
          <LineZ
            x={x + 0.4}
            from={CLUSTER_Z - 0.05}
            to={IDENTITY_Z + 0.45}
            y={0.4}
            color={palette.teal}
            highlighted={id('sa')}
            {...r}
          />
        </>
      ) : null}
      {state.barrier ? (
        <Block
          position={[x, 0.7, (IDENTITY_Z + BUCKET_Z) / 2]}
          size={[1.6, 1.1, 0.15]}
          color={palette.slate}
          highlighted={id('barrier')}
          {...r}
        />
      ) : null}
      {state.binding ? (
        <LineZ
          x={x}
          from={IDENTITY_Z - 0.45}
          to={BUCKET_Z + 0.6}
          y={0.4}
          color={palette.orange}
          highlighted={id('binding')}
          {...r}
        />
      ) : null}
      {state.bucket ? (
        <Block
          position={[x, 0.5, BUCKET_Z]}
          size={[1.2, 0.9, 1.2]}
          color={palette.yellow}
          highlighted={id('bucket')}
          {...r}
        />
      ) : null}
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const columns: readonly [Provider, number][] = [
    ['gke', -3.5],
    ['eks', 0],
    ['aks', 3.5],
  ];

  return (
    <>
      <Lights />
      <Floor size={16} />
      {columns.map(([provider, x]) => (
        <Column
          key={provider}
          provider={provider}
          x={x}
          state={columnState(provider, index)}
          highlight={highlight}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
