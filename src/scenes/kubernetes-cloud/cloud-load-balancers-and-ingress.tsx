import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './cloud-load-balancers-and-ingress.meta';

/**
 * Kubernetes in the Cloud · Cloud Load Balancers & Ingress — an AKS cluster with
 * the shared Azure Load Balancer in front. Public IP addresses (small blocks on
 * the load balancer) appear for each LoadBalancer Service, then a single violet
 * Gateway replaces them. Behind the cluster, three columns compare GKE, EKS and AKS.
 */

const STEPS = [
  'ways-in',
  'set-up',
  'load-balancer-service',
  'one-per-service',
  'share-one-door',
  'cafe-behind-gateway',
  'provider-options',
  'clean-up',
] as const;

const NODE_1_X = -1.8;
const NODE_2_X = 1.8;
const NODE_Z = -0.8;
const POD_FRONT_Z = NODE_Z + 0.45;
const LB_Z = 2.6;
const LB_BACK_Z = LB_Z - 0.25;
const IP_CAFE_X = -2;
const IP_CAFE_2_X = -1.5;
const GATEWAY_X = 1.8;
const GATEWAY_Z = 1.3;
const ROUTE_Z = 0.6;
const PROVIDER_Z = -4.2;

interface LineProps {
  color: string;
  y: number;
  highlighted: boolean;
  reducedMotion: boolean;
  opacity?: number;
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
      opacity={rest.opacity ?? 1}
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

/** One provider's column: LoadBalancer Services, then Ingress, then Gateway API. */
function ProviderColumn({
  id,
  x,
  ingressOpacity = 1,
  highlighted,
  reducedMotion,
}: {
  id: string;
  x: number;
  ingressOpacity?: number;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  const r = { reducedMotion, highlighted };
  return (
    <group name={id}>
      <Block position={[x, 0.15, PROVIDER_Z]} size={[1.6, 0.3, 1.2]} color={palette.slate} {...r} />
      <Block position={[x, 0.55, PROVIDER_Z]} size={[1.2, 0.5, 0.9]} color={palette.orange} {...r} />
      <Block
        position={[x, 1.1, PROVIDER_Z]}
        size={[1.2, 0.5, 0.9]}
        color={palette.teal}
        opacity={ingressOpacity}
        {...r}
      />
      <Block position={[x, 1.65, PROVIDER_Z]} size={[1.2, 0.5, 0.9]} color={palette.violet} {...r} />
    </group>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const cleaned = stepId === 'clean-up';
  const cluster = index >= 0 && !cleaned;
  const doors = stepId === 'ways-in';
  const loadBalancer = index >= 1 && !cleaned;
  const cafeIp = index >= 2 && index <= 4;
  const cafe2Ip = stepId === 'one-per-service';
  const gatewayClass = index >= 4 && !cleaned;
  const gateway = index >= 5 && !cleaned;
  const providers = stepId === 'provider-options';
  const r = { reducedMotion };

  return (
    <>
      <Lights />
      <Floor />
      {cluster ? (
        <>
          {/* The AKS cluster, its two Nodes and the café Pod */}
          <Block position={[0, 0.15, -0.6]} size={[8, 0.3, 4.4]} color={palette.slate} {...r} />
          <Block
            position={[NODE_1_X, 0.4, NODE_Z]}
            size={[2.8, 0.2, 2.4]}
            color={palette.teal}
            highlighted={highlight.has('node-1')}
            {...r}
          />
          <Block
            position={[NODE_2_X, 0.4, NODE_Z]}
            size={[2.8, 0.2, 2.4]}
            color={palette.teal}
            highlighted={highlight.has('node-2')}
            {...r}
          />
          <Block
            position={[NODE_1_X, 0.95, NODE_Z]}
            size={[0.9, 0.9, 0.9]}
            color={palette.pink}
            highlighted={highlight.has('pod')}
            {...r}
          />
        </>
      ) : null}
      {doors ? (
        <>
          {/* Three ways in: LoadBalancer Service, Ingress, Gateway */}
          <Block
            position={[-2.2, 1, 2.8]}
            size={[1, 1.6, 0.25]}
            color={palette.orange}
            highlighted={highlight.has('door-lb')}
            {...r}
          />
          <Block
            position={[0, 1, 2.8]}
            size={[1, 1.6, 0.25]}
            color={palette.teal}
            highlighted={highlight.has('door-ingress')}
            {...r}
          />
          <Block
            position={[2.2, 1, 2.8]}
            size={[1, 1.6, 0.25]}
            color={palette.violet}
            highlighted={highlight.has('door-gateway')}
            {...r}
          />
        </>
      ) : null}
      {loadBalancer ? (
        <>
          {/* The gateway engine from the application routing add-on */}
          <Block
            position={[2.6, 0.75, -1.5]}
            size={[0.5, 0.5, 0.5]}
            color={palette.violet}
            highlighted={highlight.has('engine')}
            {...r}
          />
          {/* The shared Azure Load Balancer, with the Nodes' outbound address */}
          <Block
            position={[0, 0.45, LB_Z]}
            size={[6.4, 0.4, 0.5]}
            color={palette.orange}
            highlighted={highlight.has('load-balancer')}
            {...r}
          />
          <Block position={[2.8, 0.8, LB_Z]} size={[0.45, 0.3, 0.3]} color={palette.slate} {...r} />
        </>
      ) : null}
      {cafeIp ? (
        <>
          {/* The café Service's own public IP address */}
          <Block
            position={[IP_CAFE_X, 0.8, LB_Z]}
            size={[0.45, 0.3, 0.3]}
            color={palette.yellow}
            highlighted={highlight.has('ip-cafe')}
            {...r}
          />
          <LineZ
            x={IP_CAFE_X}
            from={LB_BACK_Z}
            to={POD_FRONT_Z}
            y={0.55}
            color={palette.yellow}
            highlighted={highlight.has('line-cafe')}
            {...r}
          />
        </>
      ) : null}
      {cafe2Ip ? (
        <>
          {/* A second LoadBalancer Service: another address */}
          <Block
            position={[IP_CAFE_2_X, 0.8, LB_Z]}
            size={[0.45, 0.3, 0.3]}
            color={palette.yellow}
            highlighted={highlight.has('ip-cafe-2')}
            {...r}
          />
          <LineZ
            x={IP_CAFE_2_X}
            from={LB_BACK_Z}
            to={POD_FRONT_Z}
            y={0.65}
            color={palette.yellow}
            highlighted={highlight.has('line-cafe-2')}
            {...r}
          />
        </>
      ) : null}
      {gatewayClass ? (
        /* The approuting-istio GatewayClass */
        <Block
          position={[3.2, 1, -2.4]}
          size={[1, 1.2, 0.1]}
          color={palette.violet}
          highlighted={highlight.has('gateway-class')}
          {...r}
        />
      ) : null}
      {gateway ? (
        <>
          {/* One public address for the Gateway, and the Gateway door */}
          <Block
            position={[GATEWAY_X, 0.8, LB_Z]}
            size={[0.45, 0.3, 0.3]}
            color={palette.violet}
            highlighted={highlight.has('ip-gateway')}
            {...r}
          />
          <LineZ
            x={GATEWAY_X}
            from={LB_BACK_Z}
            to={GATEWAY_Z + 0.13}
            y={0.55}
            color={palette.violet}
            highlighted={highlight.has('ip-gateway')}
            {...r}
          />
          <Block
            position={[GATEWAY_X, 1, GATEWAY_Z]}
            size={[1.1, 1.3, 0.25]}
            color={palette.violet}
            highlighted={highlight.has('gateway')}
            {...r}
          />
          {/* The Gateway's two helper Pods */}
          <Block
            position={[1.3, 0.75, -0.4]}
            size={[0.45, 0.45, 0.45]}
            color={palette.violet}
            highlighted={highlight.has('helpers')}
            {...r}
          />
          <Block
            position={[1.9, 0.75, -0.4]}
            size={[0.45, 0.45, 0.45]}
            color={palette.violet}
            highlighted={highlight.has('helpers')}
            {...r}
          />
          {/* The HTTPRoute: cafe.localtest.me → café Pod */}
          <LineZ
            x={GATEWAY_X}
            from={GATEWAY_Z - 0.13}
            to={ROUTE_Z}
            y={0.6}
            color={palette.violet}
            highlighted={highlight.has('route')}
            {...r}
          />
          <LineX
            z={ROUTE_Z}
            from={NODE_1_X}
            to={GATEWAY_X}
            y={0.6}
            color={palette.violet}
            highlighted={highlight.has('route')}
            {...r}
          />
          <LineZ
            x={NODE_1_X}
            from={ROUTE_Z}
            to={POD_FRONT_Z}
            y={0.6}
            color={palette.violet}
            highlighted={highlight.has('route')}
            {...r}
          />
          {/* Where another app would join the same Gateway */}
          <LineZ
            x={0}
            from={ROUTE_Z}
            to={-1.75}
            y={0.6}
            color={palette.violet}
            opacity={0.3}
            highlighted={false}
            {...r}
          />
          <Block position={[0, 0.95, -2.2]} size={[0.9, 0.9, 0.9]} color={palette.pink} opacity={0.25} {...r} />
        </>
      ) : null}
      {providers ? (
        <>
          <ProviderColumn id="provider-gke" x={-2.6} highlighted={highlight.has('provider-gke')} {...r} />
          <ProviderColumn id="provider-eks" x={0} highlighted={highlight.has('provider-eks')} {...r} />
          <ProviderColumn
            id="provider-aks"
            x={2.6}
            ingressOpacity={0.3}
            highlighted={highlight.has('provider-aks')}
            {...r}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
