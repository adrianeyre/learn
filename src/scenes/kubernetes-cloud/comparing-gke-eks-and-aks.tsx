import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './comparing-gke-eks-and-aks.meta';

/**
 * Kubernetes in the Cloud · Comparing GKE, EKS & AKS — three clusters side by
 * side, each a platform with a control plane at the back and Nodes with café
 * Pods at the front. Steps add kubectl's connections, colour the Nodes by who
 * manages them, add each cloud's services, and stand version-support bars and
 * price coins behind each cluster.
 */

const STEPS = [
  'same-kubernetes',
  'create-and-connect',
  'nodes',
  'around-the-cluster',
  'prices-and-versions',
  'choosing',
] as const;

type Provider = 'gke' | 'eks' | 'aks';

interface ClusterSpec {
  id: Provider;
  x: number;
  /** Months of standard support, then of paid extra support. */
  standardMonths: number;
  extraMonths: number;
  /** Hourly control-plane fee coins, as used in this Course (AKS on the Free tier has none). */
  coins: number;
  /** Nodes looked after by the provider (Autopilot). */
  providerNodes: boolean;
}

const CLUSTERS: readonly ClusterSpec[] = [
  { id: 'gke', x: -4.2, standardMonths: 14, extraMonths: 10, coins: 1, providerNodes: true },
  { id: 'eks', x: 0, standardMonths: 14, extraMonths: 12, coins: 1, providerNodes: false },
  { id: 'aks', x: 4.2, standardMonths: 12, extraMonths: 12, coins: 0, providerNodes: false },
];

const CP_Z = -1.3;
const NODE_Z = 0.8;
const LINE_Y = 1.7;
const KUBECTL_Z = 3.4;
const MONTH = 0.09;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const manifests = stepId === 'same-kubernetes' || stepId === 'choosing';
  const connect = stepId === 'create-and-connect';
  const nodeModes = index >= 2;
  const services = index >= 3;
  const support = stepId === 'prices-and-versions';
  const lit = (id: string) => highlight.has(id);
  const r = { reducedMotion };

  return (
    <>
      <Lights />
      <Floor size={16} />
      {CLUSTERS.map((c) => (
        <group key={c.id}>
          {/* The cluster platform */}
          <Block
            position={[c.x, 0.15, 0]}
            size={[3.6, 0.3, 4.4]}
            color={palette.slate}
            highlighted={lit(c.id)}
            {...r}
          />
          {/* The provider-run control plane */}
          <Block position={[c.x, 0.75, CP_Z]} size={[1.6, 0.9, 0.8]} color={palette.violet} {...r} />
          {/* Two Nodes, each with a café Pod */}
          {[-0.8, 0.8].map((dx) => (
            <group key={dx}>
              <Block
                position={[c.x + dx, 0.4, NODE_Z]}
                size={[1.4, 0.2, 1.4]}
                color={nodeModes && c.providerNodes ? palette.violet : '#3d4456'}
                highlighted={lit(`${c.id}-nodes`)}
                {...r}
              />
              <Block
                position={[c.x + dx, 0.8, NODE_Z]}
                size={[0.55, 0.55, 0.55]}
                color={palette.pink}
                highlighted={lit('pods')}
                {...r}
              />
            </group>
          ))}
          {manifests ? (
            /* A line down from the manifests card to this control plane */
            <Block
              position={[c.x, 2.25, CP_Z]}
              size={[0.1, 1.9, 0.1]}
              color={palette.pink}
              highlighted={lit('manifests')}
              {...r}
            />
          ) : null}
          {connect ? (
            <>
              {/* kubectl's context for this cluster: a line back to the control plane */}
              <Block
                position={[c.x, LINE_Y, (KUBECTL_Z + CP_Z) / 2]}
                size={[0.1, 0.1, KUBECTL_Z - CP_Z]}
                color={palette.slate}
                highlighted={lit('contexts')}
                {...r}
              />
              <Block
                position={[c.x, 1.45, CP_Z]}
                size={[0.1, 0.5, 0.1]}
                color={palette.slate}
                highlighted={lit('contexts')}
                {...r}
              />
            </>
          ) : null}
          {services ? (
            <>
              {/* Load balancer in front, registry back left, identity key back right */}
              <Block
                position={[c.x, 0.2, 2.75]}
                size={[2.4, 0.4, 0.6]}
                color={palette.orange}
                highlighted={lit('load-balancers')}
                {...r}
              />
              <Block
                position={[c.x - 1.35, 0.7, CP_Z]}
                size={[0.6, 0.8, 0.6]}
                color={palette.teal}
                highlighted={lit('registries')}
                {...r}
              />
              <Block
                position={[c.x + 1.35, 0.6, CP_Z]}
                size={[0.5, 0.3, 0.3]}
                color={palette.yellow}
                highlighted={lit('identities')}
                {...r}
              />
            </>
          ) : null}
          {support ? (
            <>
              {/* Version support: standard (teal) then paid extra support (orange) */}
              <Block
                position={[c.x - 0.5, (c.standardMonths * MONTH) / 2, -2.8]}
                size={[0.6, c.standardMonths * MONTH, 0.6]}
                color={palette.teal}
                highlighted={lit('support-bars')}
                {...r}
              />
              <Block
                position={[c.x - 0.5, c.standardMonths * MONTH + (c.extraMonths * MONTH) / 2, -2.8]}
                size={[0.6, c.extraMonths * MONTH, 0.6]}
                color={palette.orange}
                highlighted={lit('support-bars')}
                {...r}
              />
              {c.coins > 0 ? (
                <Block
                  position={[c.x + 0.6, 0.1, -2.8]}
                  size={[0.6, 0.2, 0.6]}
                  color={palette.yellow}
                  highlighted={lit('coins')}
                  {...r}
                />
              ) : null}
            </>
          ) : null}
        </group>
      ))}
      {manifests ? (
        <>
          {/* Your manifests: one card above, with a line across to all three */}
          <Block
            position={[0, 3.6, CP_Z]}
            size={[1.8, 0.8, 0.12]}
            color={palette.pink}
            highlighted={lit('manifests')}
            {...r}
          />
          <Block
            position={[0, 3.2, CP_Z]}
            size={[8.5, 0.1, 0.1]}
            color={palette.pink}
            highlighted={lit('manifests')}
            {...r}
          />
        </>
      ) : null}
      {connect ? (
        <>
          {/* Your computer with kubectl, and a line across to each cluster's context */}
          <Block
            position={[0, 0.4, KUBECTL_Z]}
            size={[1.4, 0.8, 0.8]}
            color={palette.slate}
            highlighted={lit('kubectl')}
            {...r}
          />
          <Block
            position={[0, 1.25, KUBECTL_Z]}
            size={[0.1, 0.9, 0.1]}
            color={palette.slate}
            highlighted={lit('kubectl')}
            {...r}
          />
          <Block
            position={[0, LINE_Y, KUBECTL_Z]}
            size={[8.5, 0.1, 0.1]}
            color={palette.slate}
            highlighted={lit('contexts')}
            {...r}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
