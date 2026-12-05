import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './services-and-networking.meta';

/**
 * Kubernetes Fundamentals · Services & Networking — the café Pods on two
 * worker Nodes (pads), with a Service (a long bar in front) linked to every
 * Pod its selector matches. A client calls it by name, a port-forward reaches
 * just one Pod, a relabelled Pod drops out, and NodePorts open on each Node.
 */

const STEPS = [
  'pod-ips-change',
  'create-a-service',
  'reach-by-name',
  'port-forward',
  'labels-and-selectors',
  'service-types',
  'tidy-up',
] as const;

const NODE_Z = -0.8;
const POD_Z = -0.4;
const SERVICE_Z = 1.6;

/** A café Pod: an id and the x position of its spot on a worker Node. */
interface PodSpot {
  id: string;
  x: number;
}

const POD_1: PodSpot = { id: 'pod-1', x: -3.2 };
const POD_2: PodSpot = { id: 'pod-2', x: -1.4 };
const POD_3: PodSpot = { id: 'pod-3', x: 3.2 };
const POD_4: PodSpot = { id: 'pod-4', x: 1.4 };

/** A bar from the Service back to the front of a Pod. */
function ServiceLink({ x, highlighted, reducedMotion }: { x: number; highlighted: boolean; reducedMotion: boolean }) {
  const back = POD_Z + 0.35;
  const front = SERVICE_Z - 0.25;
  return (
    <Block
      position={[x, 0.9, (back + front) / 2]}
      size={[0.12, 0.12, front - back]}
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
  const service = index >= 1 && !tidy;
  const client = stepId === 'reach-by-name';
  const portForward = stepId === 'port-forward';
  const relabelled = index >= 4 && !tidy;
  const nodePorts = stepId === 'service-types';

  // The Pods the Service's selector matches; after relabelling, pod-1 is off duty and pod-4 replaces it.
  const pods: PodSpot[] = relabelled ? [POD_2, POD_3, POD_4] : [POD_1, POD_2, POD_3];
  const offDuty: Vec3 = [POD_1.x, 0.75, NODE_Z - 0.8];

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
      {/* Two worker Nodes */}
      {[-2.3, 2.3].map((x) => (
        <Block
          key={x}
          position={[x, 0.35, NODE_Z]}
          size={[4, 0.1, 2.6]}
          color={palette.teal}
          opacity={0.8}
          highlighted={highlight.has('nodes')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The café Pods */}
      {running
        ? pods.map((pod) => (
            <Block
              key={pod.id}
              position={[pod.x, 0.75, POD_Z]}
              size={[0.7, 0.7, 0.7]}
              color={palette.pink}
              highlighted={highlight.has(pod.id)}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {/* The deleted Pod, fallen off its Node */}
      {stepId === 'pod-ips-change' ? (
        <Block
          position={[3.6, 0.35, 3.6]}
          size={[0.7, 0.7, 0.7]}
          color={palette.pink}
          opacity={0.35}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* The relabelled, off-duty Pod: still running, but no longer selected */}
      {relabelled ? (
        <Block
          position={offDuty}
          size={[0.7, 0.7, 0.7]}
          color={palette.slate}
          highlighted={highlight.has('off-duty')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* The cafe Service and its links to the selected Pods */}
      {service ? (
        <>
          <Block
            position={[0, 1.0, SERVICE_Z]}
            size={[7.2, 0.35, 0.5]}
            color={palette.violet}
            highlighted={highlight.has('service')}
            reducedMotion={reducedMotion}
          />
          {pods.map((pod) => (
            <ServiceLink key={pod.id} x={pod.x} highlighted={highlight.has('links')} reducedMotion={reducedMotion} />
          ))}
        </>
      ) : null}
      {/* A client Pod calling the Service by name */}
      {client ? (
        <>
          <Block
            position={[0, 0.75, 2.8]}
            size={[0.7, 0.7, 0.7]}
            color={palette.yellow}
            highlighted={highlight.has('client')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0, 0.9, 2.12]}
            size={[0.12, 0.12, 0.65]}
            color={palette.yellow}
            highlighted={highlight.has('client')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* port-forward: one line from your computer to one Pod, under the Service */}
      {portForward ? (
        <>
          <Block
            position={[POD_2.x, 0.45, 2.75]}
            size={[0.6, 0.3, 0.4]}
            color={palette.yellow}
            highlighted={highlight.has('port-forward')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[POD_2.x, 0.45, (2.55 + POD_Z + 0.35) / 2]}
            size={[0.12, 0.12, 2.55 - (POD_Z + 0.35)]}
            color={palette.yellow}
            highlighted={highlight.has('port-forward')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* NodePort: a port opened on every Node */}
      {nodePorts
        ? [-4.6, 4.6].map((x) => (
            <Block
              key={x}
              position={[x, 0.5, NODE_Z]}
              size={[0.4, 0.4, 0.6]}
              color={palette.orange}
              highlighted={highlight.has('node-ports')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
