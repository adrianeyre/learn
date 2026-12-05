import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './scaling-and-self-healing.meta';

/**
 * Kubernetes Fundamentals · Scaling & Self-healing — the cluster as a platform
 * with two worker Nodes. Café Pods stand in a row on the left worker, beside
 * the storage claim, with the Service in front and the Deployment behind. A
 * crashed container turns its Pod orange and adds a restart counter; a Pod
 * that isn't ready is see-through and gets no Service line; under load the
 * HorizontalPodAutoscaler adds Pods until there are five.
 */

const WHITE = '#ffffff';
/** The x position of each Pod slot (0–4) in the row on worker Node 1. */
const podX = (slot: number) => -4.2 + slot;
const POD_Y = 0.82;
const POD_Z = 0;
const SERVICE_Z = 1.4;
const LINE_Y = 0.55;
const BOARD_Z = -2.2;
const DEPLOYMENT_X = -2.2;
const HPA_X = 1.6;
const METRICS: [number, number, number] = [3.9, 0.82, -0.8];
const LOAD: [number, number, number] = [2.5, 0.82, 0.6];

interface PodState {
  /** Slot 0–4 in the row. */
  slot: number;
  ready: boolean;
  crashed?: boolean;
  restarted?: boolean;
}

function podsFor(stepId: string | null): PodState[] {
  switch (stepId) {
    case 'run-the-cafe':
      return [
        { slot: 0, ready: true },
        { slot: 1, ready: true },
      ];
    case 'restart-a-container':
      return [
        { slot: 0, ready: true, crashed: true, restarted: true },
        { slot: 1, ready: true },
      ];
    case 'readiness':
      return [
        { slot: 0, ready: true, restarted: true },
        { slot: 1, ready: true },
        { slot: 2, ready: false },
      ];
    case 'replace-and-scale':
      return [0, 1, 2, 3].map((slot) => ({ slot, ready: true }));
    case 'metrics':
      return [
        { slot: 0, ready: true },
        { slot: 1, ready: true },
      ];
    case 'autoscale':
      return [0, 1, 2, 3, 4].map((slot) => ({ slot, ready: true }));
    default:
      return [];
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const r = { reducedMotion };
  const tidy = stepId === 'tidy-up';
  const pods = podsFor(stepId);
  const showCafe = pods.length > 0;
  const showMetrics = stepId === 'metrics' || stepId === 'autoscale';
  const autoscale = stepId === 'autoscale';
  const gaugeHeight = autoscale ? 1.1 : 0.15;
  const rowEnd = podX(Math.max(pods.length - 1, 1));

  if (tidy) {
    return (
      <>
        <Lights />
        <Floor />
      </>
    );
  }

  return (
    <>
      <Lights />
      <Floor />
      {/* The learn cluster */}
      <Block position={[0, 0.15, 0]} size={[11, 0.3, 6]} color={palette.slate} {...r} />
      {/* Worker Node 1 (left) and worker Node 2 (right) */}
      <Block
        position={[-2.2, 0.36, 0]}
        size={[5.8, 0.12, 3.6]}
        color={palette.violet}
        opacity={0.35}
        highlighted={highlight.has('node-1')}
        {...r}
      />
      <Block
        position={[3.3, 0.36, 0]}
        size={[3.6, 0.12, 3.6]}
        color={palette.violet}
        opacity={0.35}
        highlighted={highlight.has('node-2')}
        {...r}
      />
      {showCafe ? (
        <>
          {/* The storage claim (ReadWriteOnce): keeps every café Pod on this Node */}
          <Block
            position={[-4.6, 0.62, -1.3]}
            size={[0.6, 0.4, 0.6]}
            color={palette.teal}
            highlighted={highlight.has('pvc')}
            {...r}
          />
          {/* The cafe Deployment */}
          <Block
            position={[DEPLOYMENT_X, 1.3, BOARD_Z]}
            size={[2.2, 1.6, 0.12]}
            color={palette.violet}
            highlighted={highlight.has('deployment')}
            {...r}
          />
          {/* The cafe Service, with a line to every ready Pod */}
          <Block
            position={[(podX(0) - 0.4 + rowEnd + 0.4) / 2, LINE_Y, SERVICE_Z]}
            size={[rowEnd - podX(0) + 0.8, 0.3, 0.4]}
            color={palette.yellow}
            highlighted={highlight.has('service')}
            {...r}
          />
          {pods.map((pod) => {
            const x = podX(pod.slot);
            const id = `pod-${pod.slot + 1}`;
            return (
              <group key={pod.slot}>
                <Block
                  position={[x, POD_Y, POD_Z]}
                  size={[0.8, 0.8, 0.8]}
                  color={pod.crashed ? palette.orange : palette.pink}
                  opacity={pod.ready ? 1 : 0.45}
                  highlighted={highlight.has(pod.ready ? id : 'pod-bad')}
                  {...r}
                />
                {/* Health light: white when the probes pass, dark when not ready */}
                <Block
                  position={[x - 0.15, 1.3, POD_Z]}
                  size={[0.22, 0.12, 0.22]}
                  color={pod.ready ? WHITE : palette.slate}
                  {...r}
                />
                {pod.restarted ? (
                  <Block position={[x + 0.2, 1.37, POD_Z]} size={[0.25, 0.25, 0.25]} color={palette.orange} {...r} />
                ) : null}
                {pod.ready ? (
                  <Block
                    position={[x, LINE_Y, (SERVICE_Z - 0.2 + POD_Z + 0.4) / 2]}
                    size={[0.08, 0.08, SERVICE_Z - 0.2 - (POD_Z + 0.4)]}
                    color={palette.yellow}
                    highlighted={highlight.has('service')}
                    {...r}
                  />
                ) : null}
                {showMetrics ? (
                  <Block
                    position={[x, 1.25 + gaugeHeight / 2, POD_Z - 0.55]}
                    size={[0.15, gaugeHeight, 0.15]}
                    color={palette.orange}
                    highlighted={highlight.has(`gauge-${pod.slot + 1}`)}
                    {...r}
                  />
                ) : null}
              </group>
            );
          })}
        </>
      ) : null}
      {showMetrics ? (
        <Block
          position={METRICS}
          size={[0.8, 0.8, 0.8]}
          color={palette.teal}
          highlighted={highlight.has('metrics-server')}
          {...r}
        />
      ) : null}
      {autoscale ? (
        <>
          {/* The HorizontalPodAutoscaler, linked to the Deployment it scales */}
          <Block
            position={[HPA_X, 1.3, BOARD_Z]}
            size={[1.6, 1.4, 0.12]}
            color={palette.orange}
            highlighted={highlight.has('hpa')}
            {...r}
          />
          <Block
            position={[(DEPLOYMENT_X + 1.1 + HPA_X - 0.8) / 2, 1.3, BOARD_Z]}
            size={[HPA_X - 0.8 - (DEPLOYMENT_X + 1.1), 0.1, 0.1]}
            color={palette.orange}
            highlighted={highlight.has('hpa')}
            {...r}
          />
          {/* metrics-server → HPA: the CPU readings */}
          <Block
            position={[METRICS[0], 0.5, (METRICS[2] - 0.4 + BOARD_Z) / 2]}
            size={[0.08, 0.08, METRICS[2] - 0.4 - BOARD_Z]}
            color={palette.teal}
            {...r}
          />
          <Block
            position={[(HPA_X + 0.8 + METRICS[0]) / 2, 0.5, BOARD_Z]}
            size={[METRICS[0] - (HPA_X + 0.8), 0.08, 0.08]}
            color={palette.teal}
            {...r}
          />
          {/* The load Pod, sending requests into the Service */}
          <Block
            position={LOAD}
            size={[0.8, 0.8, 0.8]}
            color={palette.yellow}
            highlighted={highlight.has('load')}
            {...r}
          />
          <Block
            position={[LOAD[0], LINE_Y, (LOAD[2] + 0.4 + SERVICE_Z) / 2]}
            size={[0.08, 0.08, SERVICE_Z - (LOAD[2] + 0.4)]}
            color={palette.yellow}
            highlighted={highlight.has('load')}
            {...r}
          />
          <Block
            position={[(rowEnd + 0.4 + LOAD[0]) / 2, LINE_Y, SERVICE_Z]}
            size={[LOAD[0] - (rowEnd + 0.4), 0.08, 0.08]}
            color={palette.yellow}
            highlighted={highlight.has('load')}
            {...r}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
