import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './deploying-to-gke.meta';

/**
 * Kubernetes in the Cloud · Deploying to GKE — your computer on the left, an
 * Artifact Registry repository behind it, and the GKE Autopilot cluster as a
 * platform with a Google-run control plane. Autopilot adds Nodes when the café
 * Pod arrives; a cloud load balancer at the front opens it to the internet.
 */

const STEPS = [
  'get-ready',
  'push-image',
  'create-cluster',
  'connect-kubectl',
  'deploy-cafe',
  'expose-cafe',
  'look-around',
  'clean-up',
] as const;

const LEFT_X = -4.3;
const LAPTOP_Z = 1.8;
const REGISTRY_Z = -1.7;
const CLUSTER_X = 1.2;
const NODE_A_X = 0;
const NODE_B_X = 2.6;
const NODE_Z = 0.6;
const LB_Z = 3.1;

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

/** A thin bar running left to right (along x) at a given z. */
function LineX({ z, from, to, ...rest }: LineProps & { z: number; from: number; to: number }) {
  return (
    <Block
      position={[(from + to) / 2, rest.y, z]}
      size={[Math.abs(to - from), 0.1, 0.1]}
      color={rest.color}
      highlighted={rest.highlighted}
      reducedMotion={rest.reducedMotion}
    />
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const cleaned = stepId === 'clean-up';
  const laptop = index >= 0;
  const registry = index >= 1 && !cleaned;
  const cluster = index >= 2 && !cleaned;
  const connected = index >= 3 && !cleaned;
  const deployed = index >= 4 && !cleaned;
  const exposed = index >= 5 && !cleaned;
  const r = { reducedMotion };

  return (
    <>
      <Lights />
      <Floor />
      {laptop ? (
        <>
          {/* Your computer, with gcloud, docker and kubectl */}
          <Block
            position={[LEFT_X, 0.4, LAPTOP_Z]}
            size={[1.4, 0.8, 1]}
            color={palette.violet}
            highlighted={highlight.has('laptop')}
            {...r}
          />
          {/* Its screen */}
          <Block position={[LEFT_X, 1.1, LAPTOP_Z - 0.45]} size={[1.2, 0.7, 0.08]} color={palette.slate} {...r} />
        </>
      ) : null}
      {registry ? (
        <>
          {/* Artifact Registry repository: learn */}
          <Block
            position={[LEFT_X, 0.6, REGISTRY_Z]}
            size={[1.4, 1.2, 1.2]}
            color={palette.yellow}
            highlighted={highlight.has('registry')}
            {...r}
          />
          {/* The café image inside it */}
          <Block
            position={[LEFT_X, 1.45, REGISTRY_Z]}
            size={[0.5, 0.5, 0.5]}
            color={palette.pink}
            highlighted={highlight.has('image')}
            {...r}
          />
          {/* docker push: computer → registry */}
          <LineZ
            x={LEFT_X + 0.4}
            from={LAPTOP_Z - 0.5}
            to={REGISTRY_Z + 0.6}
            y={0.15}
            color={palette.pink}
            highlighted={highlight.has('push-line')}
            {...r}
          />
        </>
      ) : null}
      {cluster ? (
        <>
          {/* The learn cluster in europe-west2 */}
          <Block
            position={[CLUSTER_X, 0.15, 0]}
            size={[6.4, 0.3, 5]}
            color={palette.slate}
            highlighted={highlight.has('cluster')}
            {...r}
          />
          {/* Control plane, run by Google */}
          <Block
            position={[CLUSTER_X, 0.9, -1.7]}
            size={[3, 1.2, 0.8]}
            color={palette.teal}
            highlighted={highlight.has('control-plane')}
            {...r}
          />
        </>
      ) : null}
      {connected ? (
        // kubectl's new context: computer → cluster
        <LineX
          z={LAPTOP_Z}
          from={LEFT_X + 0.7}
          to={CLUSTER_X - 3.2}
          y={0.5}
          color={palette.violet}
          highlighted={highlight.has('kube-link')}
          {...r}
        />
      ) : null}
      {deployed ? (
        <>
          {/* Nodes that Autopilot adds */}
          <Block
            position={[NODE_A_X, 0.4, NODE_Z]}
            size={[2.2, 0.2, 1.8]}
            color={palette.violet}
            opacity={0.55}
            highlighted={highlight.has('node-a')}
            {...r}
          />
          <Block
            position={[NODE_B_X, 0.4, NODE_Z]}
            size={[2.2, 0.2, 1.8]}
            color={palette.violet}
            opacity={0.55}
            highlighted={highlight.has('node-b')}
            {...r}
          />
          {/* One café Pod and its ReadWriteOnce disk */}
          <Block
            position={[NODE_A_X - 0.3, 0.9, NODE_Z]}
            size={[0.8, 0.8, 0.8]}
            color={palette.pink}
            highlighted={highlight.has('pod')}
            {...r}
          />
          <Block
            position={[NODE_A_X + 0.6, 0.75, NODE_Z]}
            size={[0.4, 0.5, 0.4]}
            color={palette.yellow}
            highlighted={highlight.has('disk')}
            {...r}
          />
          {/* Image pull: registry → Node */}
          <LineZ
            x={LEFT_X + 0.7}
            from={REGISTRY_Z + 0.6}
            to={-0.6}
            y={0.35}
            color={palette.yellow}
            highlighted={highlight.has('pull-line')}
            {...r}
          />
          <LineX
            z={-0.6}
            from={LEFT_X + 0.7}
            to={NODE_A_X - 0.3}
            y={0.35}
            color={palette.yellow}
            highlighted={highlight.has('pull-line')}
            {...r}
          />
          <LineZ
            x={NODE_A_X - 0.3}
            from={-0.6}
            to={NODE_Z - 0.4}
            y={0.35}
            color={palette.yellow}
            highlighted={highlight.has('pull-line')}
            {...r}
          />
        </>
      ) : null}
      {exposed ? (
        <>
          {/* Cloud load balancer with a public IP */}
          <Block
            position={[CLUSTER_X, 0.6, LB_Z]}
            size={[3, 0.7, 0.6]}
            color={palette.orange}
            highlighted={highlight.has('load-balancer')}
            {...r}
          />
          {/* Load balancer → café Pod */}
          <LineZ
            x={NODE_A_X - 0.3}
            from={LB_Z - 0.3}
            to={NODE_Z + 0.4}
            y={0.6}
            color={palette.orange}
            highlighted={highlight.has('lb-line')}
            {...r}
          />
          {/* curl from your computer → load balancer */}
          <LineX
            z={LB_Z}
            from={LEFT_X}
            to={CLUSTER_X - 1.5}
            y={0.6}
            color={palette.orange}
            highlighted={highlight.has('visit-line')}
            {...r}
          />
          <LineZ
            x={LEFT_X}
            from={LAPTOP_Z + 0.5}
            to={LB_Z}
            y={0.6}
            color={palette.orange}
            highlighted={highlight.has('visit-line')}
            {...r}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
