import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './ingress.meta';

/**
 * Kubernetes Fundamentals · Ingress — the cluster as a platform with your
 * computer on the floor in front. First each Service has its own orange load
 * balancer; then one yellow gate (the Traefik Ingress controller) takes over,
 * and rule cards beside it send traffic along lines to the café Service (teal)
 * and the kitchen Service (violet). A grey card of the wrong class is ignored
 * until patched, and a padlock and a second port line show HTTPS.
 */

const STEPS = [
  'one-front-door',
  'install-controller',
  'host-routing',
  'path-routing',
  'ingress-class',
  'https-and-next',
  'tidy-up',
] as const;

const GATE_Z = 2;
const GATE_BACK = GATE_Z - 0.25;
const GATE_FRONT = GATE_Z + 0.25;
const COMPUTER_Z = 4.6;
const SERVICE_Z = -0.4;
const POD_Z = -2;
const CAFE_X = -2.2;
const KITCHEN_X = 2.2;
const CAFE_PODS = [-3, -1.4];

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

/** An L-shaped route from the back of the gate to the front of a Service. */
function Route({
  gateX,
  serviceX,
  color,
  highlighted,
  reducedMotion,
}: {
  gateX: number;
  serviceX: number;
  color: string;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  const turnZ = 0.6;
  const line = { color, highlighted, reducedMotion, y: 0.45 };
  return (
    <>
      <LineZ x={gateX} from={GATE_BACK} to={turnZ} {...line} />
      <LineX z={turnZ} from={Math.min(gateX, serviceX)} to={Math.max(gateX, serviceX)} {...line} />
      <LineZ x={serviceX} from={turnZ} to={SERVICE_Z + 0.25} {...line} />
    </>
  );
}

/** A Service bar with a line back to each of its Pods. */
function ServiceWithPods({
  x,
  width,
  podXs,
  color,
  podColor,
  highlighted,
  reducedMotion,
}: {
  x: number;
  width: number;
  podXs: number[];
  color: string;
  podColor: string;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  const r = { reducedMotion };
  return (
    <>
      <Block position={[x, 0.6, SERVICE_Z]} size={[width, 0.4, 0.5]} color={color} highlighted={highlighted} {...r} />
      {podXs.map((podX) => (
        <group key={podX}>
          <Block position={[podX, 0.8, POD_Z]} size={[0.9, 0.9, 0.9]} color={podColor} {...r} />
          <LineZ x={podX} from={SERVICE_Z - 0.25} to={POD_Z + 0.45} y={0.6} color={color} highlighted={false} {...r} />
        </group>
      ))}
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const tidy = stepId === 'tidy-up';
  const loadBalancers = stepId === 'one-front-door';
  const controller = index >= 1 && !tidy;
  const cafe = (index >= 2 && !tidy) || loadBalancers;
  const kitchen = (index >= 3 && !tidy) || loadBalancers;
  const cakes = index >= 4 && !tidy;
  const cakesPatched = index >= 5 && !tidy;
  const https = index >= 5 && !tidy;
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
      {/* Your computer, on the floor in front of the cluster */}
      <Block
        position={[0, 0.5, COMPUTER_Z]}
        size={[1.4, 0.9, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('computer')}
        {...r}
      />
      {loadBalancers ? (
        <>
          {/* One load balancer per Service: the costly way */}
          {[CAFE_X, KITCHEN_X].map((x) => (
            <group key={x}>
              <Block
                position={[x, 0.5, 3.8]}
                size={[1, 0.8, 0.8]}
                color={palette.orange}
                highlighted={highlight.has('load-balancers')}
                {...r}
              />
              <LineZ
                x={x}
                from={3.4}
                to={SERVICE_Z + 0.25}
                y={0.45}
                color={palette.orange}
                highlighted={highlight.has('load-balancers')}
                {...r}
              />
            </group>
          ))}
        </>
      ) : null}
      {controller ? (
        <>
          {/* The control-plane Node, with the Traefik gate on it */}
          <Block position={[0, 0.35, GATE_Z]} size={[3, 0.1, 1]} color={palette.teal} {...r} />
          <Block
            position={[0, 0.9, GATE_Z]}
            size={[2.4, 1.1, 0.5]}
            color={palette.yellow}
            highlighted={highlight.has('controller')}
            {...r}
          />
          {/* Its IngressClass, traefik */}
          <Block
            position={[0.8, 1.6, GATE_Z]}
            size={[0.6, 0.3, 0.3]}
            color={palette.teal}
            highlighted={highlight.has('class-badge')}
            {...r}
          />
          {/* Port 8080 on your computer → port 80 on the Node */}
          <LineZ
            x={-0.4}
            from={GATE_FRONT}
            to={COMPUTER_Z - 0.4}
            y={0.5}
            color={palette.teal}
            highlighted={highlight.has('port-web')}
            {...r}
          />
        </>
      ) : null}
      {https ? (
        <>
          {/* Port 8443 → 443, and a padlock: the controller handles TLS */}
          <LineZ
            x={0.4}
            from={GATE_FRONT}
            to={COMPUTER_Z - 0.4}
            y={0.5}
            color={palette.orange}
            highlighted={highlight.has('port-secure')}
            {...r}
          />
          <Block
            position={[-0.5, 1.05, GATE_FRONT + 0.05]}
            size={[0.4, 0.4, 0.1]}
            color={palette.slate}
            highlighted={highlight.has('padlock')}
            {...r}
          />
        </>
      ) : null}
      {cafe ? (
        <ServiceWithPods
          x={CAFE_X}
          width={2.4}
          podXs={CAFE_PODS}
          color={palette.teal}
          podColor={palette.pink}
          highlighted={highlight.has('cafe-service')}
          {...r}
        />
      ) : null}
      {kitchen ? (
        <ServiceWithPods
          x={KITCHEN_X}
          width={1.4}
          podXs={[KITCHEN_X]}
          color={palette.violet}
          podColor={palette.violet}
          highlighted={highlight.has('kitchen-service')}
          {...r}
        />
      ) : null}
      {cafe && controller ? (
        <>
          {/* The cafe Ingress: a rule card joined to the gate, and the café route */}
          <Block
            position={[-3.6, 1.1, GATE_Z]}
            size={[1.2, 1.4, 0.12]}
            color={palette.teal}
            highlighted={highlight.has('ingress-cafe')}
            {...r}
          />
          <LineX
            z={GATE_Z}
            from={-3}
            to={-1.2}
            y={0.45}
            color={palette.teal}
            highlighted={highlight.has('ingress-cafe')}
            {...r}
          />
          <Route gateX={-0.6} serviceX={CAFE_X} color={palette.teal} highlighted={highlight.has('route-cafe')} {...r} />
        </>
      ) : null}
      {kitchen && controller ? (
        <>
          {/* The kitchen Ingress: /kitchen goes to the kitchen Service */}
          <Block
            position={[3.6, 1.1, GATE_Z]}
            size={[1.2, 1.4, 0.12]}
            color={palette.violet}
            highlighted={highlight.has('ingress-kitchen')}
            {...r}
          />
          <LineX
            z={GATE_Z}
            from={1.2}
            to={3}
            y={0.45}
            color={palette.violet}
            highlighted={highlight.has('ingress-kitchen')}
            {...r}
          />
          <Route
            gateX={0.6}
            serviceX={KITCHEN_X}
            color={palette.violet}
            highlighted={highlight.has('route-kitchen')}
            {...r}
          />
        </>
      ) : null}
      {cakes ? (
        <>
          {/* The cakes Ingress: ignored (grey, no line) until its class is traefik */}
          <Block
            position={[-2.3, 1.1, GATE_Z + 0.15]}
            size={[0.9, 0.9, 0.1]}
            color={cakesPatched ? palette.teal : palette.floor}
            highlighted={highlight.has('ingress-cakes')}
            {...r}
          />
          {cakesPatched ? (
            <LineX
              z={GATE_Z + 0.15}
              from={-1.85}
              to={-1.2}
              y={0.9}
              color={palette.teal}
              highlighted={highlight.has('ingress-cakes')}
              {...r}
            />
          ) : null}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
