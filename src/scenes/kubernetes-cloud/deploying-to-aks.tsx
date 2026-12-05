import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './deploying-to-aks.meta';

/**
 * Kubernetes in the Cloud · Deploying to AKS — your computer on the left and an
 * Azure region on the right. The resource group gains a registry, then the
 * cluster (a managed control plane, and two Nodes inside the MC_ node resource
 * group), then the café Pod with its disk, then a load balancer in front.
 * The Clean-up Step empties the region again.
 */

const STEPS = [
  'the-plan',
  'push-the-image',
  'create-the-cluster',
  'connect-kubectl',
  'deploy-the-cafe',
  'expose-the-cafe',
  'what-azure-made',
  'clean-up',
] as const;

const LAPTOP_X = -6;
const LAPTOP_Z = 1;
const REGISTRY_X = -2.5;
const REGISTRY_Z = -1.2;
const CONTROL_X = -2.5;
const CONTROL_Z = 1.2;
const NODE_1_X = 1.3;
const NODE_2_X = 3.7;
const NODE_Z = -0.4;
const LB_Z = 2.6;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const cleaned = stepId === 'clean-up';
  const group = index >= 0 && !cleaned;
  const registry = index >= 1 && !cleaned;
  const cluster = index >= 2 && !cleaned;
  const connected = index >= 3 && !cleaned;
  const cafe = index >= 4 && !cleaned;
  const ghost = stepId === 'deploy-the-cafe';
  const exposed = index >= 5 && !cleaned;
  const r = { reducedMotion };

  return (
    <>
      <Lights />
      <Floor />
      {/* Your computer: a base and a screen */}
      <Block
        position={[LAPTOP_X, 0.1, LAPTOP_Z]}
        size={[1.4, 0.12, 1]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        {...r}
      />
      <Block
        position={[LAPTOP_X, 0.6, LAPTOP_Z - 0.45]}
        size={[1.4, 0.9, 0.08]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        {...r}
      />
      {/* The Azure region, uksouth */}
      <Block position={[1, 0.15, 0.3]} size={[11, 0.3, 7.4]} color={palette.slate} {...r} />
      {group ? (
        /* The resource group learn-rg: a pale pad on the region */
        <Block
          position={[1, 0.32, 0.3]}
          size={[10.4, 0.04, 6.8]}
          color={palette.floor}
          highlighted={highlight.has('resource-group')}
          {...r}
        />
      ) : null}
      {registry ? (
        <>
          {/* Azure Container Registry with the café image inside */}
          <Block
            position={[REGISTRY_X, 0.95, REGISTRY_Z]}
            size={[1.6, 1.2, 1.2]}
            color={palette.teal}
            opacity={0.6}
            highlighted={highlight.has('registry')}
            {...r}
          />
          <Block
            position={[REGISTRY_X, 0.75, REGISTRY_Z]}
            size={[0.5, 0.5, 0.5]}
            color={palette.pink}
            highlighted={highlight.has('image')}
            {...r}
          />
          {/* docker push: computer → registry */}
          <Block
            position={[LAPTOP_X + 0.7, 0.6, (LAPTOP_Z + REGISTRY_Z) / 2]}
            size={[0.1, 0.1, LAPTOP_Z - REGISTRY_Z]}
            color={palette.teal}
            highlighted={highlight.has('push-line')}
            {...r}
          />
          <Block
            position={[(LAPTOP_X + 0.7 + REGISTRY_X - 0.8) / 2, 0.6, REGISTRY_Z]}
            size={[REGISTRY_X - 0.8 - (LAPTOP_X + 0.7), 0.1, 0.1]}
            color={palette.teal}
            highlighted={highlight.has('push-line')}
            {...r}
          />
        </>
      ) : null}
      {cluster ? (
        <>
          {/* The managed control plane: see-through, because Microsoft runs it */}
          <Block
            position={[CONTROL_X, 0.95, CONTROL_Z]}
            size={[1.6, 1.2, 1.2]}
            color={palette.violet}
            opacity={0.45}
            highlighted={highlight.has('control-plane')}
            {...r}
          />
          {/* The MC_ node resource group */}
          <Block
            position={[2.5, 0.36, 0.6]}
            size={[5, 0.04, 5.2]}
            color={palette.yellow}
            opacity={0.45}
            highlighted={highlight.has('node-group')}
            {...r}
          />
          {/* Two Nodes */}
          <Block
            position={[NODE_1_X, 0.55, NODE_Z]}
            size={[1.9, 0.35, 1.9]}
            color={palette.slate}
            highlighted={highlight.has('node-1')}
            {...r}
          />
          <Block
            position={[NODE_2_X, 0.55, NODE_Z]}
            size={[1.9, 0.35, 1.9]}
            color={palette.slate}
            highlighted={highlight.has('node-2')}
            {...r}
          />
        </>
      ) : null}
      {connected ? (
        /* kubectl: computer → control plane */
        <Block
          position={[(LAPTOP_X + 0.7 + CONTROL_X - 0.8) / 2, 0.8, CONTROL_Z]}
          size={[CONTROL_X - 0.8 - (LAPTOP_X + 0.7), 0.1, 0.1]}
          color={palette.violet}
          highlighted={highlight.has('kubectl-line')}
          {...r}
        />
      ) : null}
      {cafe ? (
        <>
          {/* The one café Pod, and its disk */}
          <Block
            position={[NODE_1_X, 1.15, NODE_Z]}
            size={[0.85, 0.85, 0.85]}
            color={palette.pink}
            highlighted={highlight.has('pod')}
            {...r}
          />
          <Block
            position={[NODE_1_X, 0.6, NODE_Z + 1.5]}
            size={[0.7, 0.45, 0.7]}
            color={palette.yellow}
            highlighted={highlight.has('disk')}
            {...r}
          />
        </>
      ) : null}
      {ghost ? (
        /* The second Pod, removed: the disk plugs into one Node at a time */
        <Block
          position={[NODE_2_X, 1.15, NODE_Z]}
          size={[0.85, 0.85, 0.85]}
          color={palette.pink}
          opacity={0.25}
          highlighted={highlight.has('ghost-pod')}
          {...r}
        />
      ) : null}
      {exposed ? (
        <>
          {/* Azure Load Balancer, with a public IP address on top */}
          <Block
            position={[2.5, 0.6, LB_Z]}
            size={[3.4, 0.45, 0.5]}
            color={palette.orange}
            highlighted={highlight.has('load-balancer')}
            {...r}
          />
          <Block
            position={[2.5, 0.98, LB_Z]}
            size={[0.5, 0.3, 0.3]}
            color={palette.yellow}
            highlighted={highlight.has('public-ip')}
            {...r}
          />
          {/* Load balancer → café Pod */}
          <Block
            position={[NODE_1_X - 0.6, 0.75, (LB_Z - 0.25 + NODE_Z + 0.95) / 2]}
            size={[0.1, 0.1, LB_Z - 0.25 - (NODE_Z + 0.95)]}
            color={palette.orange}
            highlighted={highlight.has('lb-line')}
            {...r}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
