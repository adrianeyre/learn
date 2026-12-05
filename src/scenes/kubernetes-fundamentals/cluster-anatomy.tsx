import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './cluster-anatomy.meta';

/**
 * Kubernetes Fundamentals · Cluster Anatomy — three Nodes as platforms. The
 * control-plane Node gains its four parts, the workers gain a kubelet and
 * kube-proxy, namespaces lie over them as sheets, and a café Pod is sent from
 * the API server to learn-worker.
 */

const STEPS = [
  'meet-the-cluster',
  'control-plane',
  'worker-nodes',
  'namespaces',
  'follow-a-request',
  'tidy-up',
] as const;

const CP_X = -3.2;
const WORKER_XS = [0.6, 3.6] as const;
const NODE_Y = 0.15;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const controlPlane = index >= 1;
  const agents = index >= 2;
  const namespaces = stepId === 'namespaces';
  const request = stepId === 'follow-a-request';
  const lit = (id: string) => highlight.has(id);

  return (
    <>
      <Lights />
      <Floor />
      {/* The control-plane Node */}
      <Block
        position={[CP_X, NODE_Y, 0]}
        size={[3.6, 0.3, 4]}
        color={palette.slate}
        highlighted={lit('control-plane-node')}
        reducedMotion={reducedMotion}
      />
      {/* Two worker Nodes */}
      {WORKER_XS.map((x, i) => (
        <Block
          key={x}
          position={[x, NODE_Y, 0]}
          size={[2.6, 0.3, 4]}
          color={palette.slate}
          highlighted={lit(`worker-${i + 1}`)}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* Control plane parts */}
      {controlPlane ? (
        <>
          <Block
            position={[CP_X, 0.9, 1]}
            size={[1.4, 1.2, 0.8]}
            color={palette.violet}
            highlighted={lit('api-server')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[CP_X - 1.1, 0.7, -0.9]}
            size={[0.8, 0.8, 0.8]}
            color={palette.teal}
            highlighted={lit('etcd')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[CP_X, 0.7, -0.9]}
            size={[0.8, 0.8, 0.8]}
            color={palette.pink}
            highlighted={lit('controller-manager')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[CP_X + 1.1, 0.7, -0.9]}
            size={[0.8, 0.8, 0.8]}
            color={palette.orange}
            highlighted={lit('scheduler')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* A kubelet and kube-proxy on every worker, and kube-proxy on the control plane */}
      {agents ? (
        <>
          {WORKER_XS.map((x, i) => (
            <Block
              key={`kubelet-${x}`}
              position={[x, 0.45, 1.4]}
              size={[1.8, 0.3, 0.6]}
              color={palette.yellow}
              highlighted={lit(`kubelet-${i + 1}`)}
              reducedMotion={reducedMotion}
            />
          ))}
          {[CP_X + 1.3, ...WORKER_XS.map((x) => x + 0.7)].map((x) => (
            <Block
              key={`proxy-${x}`}
              position={[x, 0.55, -1.5]}
              size={[0.5, 0.5, 0.5]}
              color={palette.teal}
              highlighted={lit('kube-proxy')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}
      {/* Namespaces as see-through sheets */}
      {namespaces ? (
        <>
          <Block
            position={[CP_X, 1.45, 0]}
            size={[3.4, 0.05, 3.8]}
            color={palette.violet}
            opacity={0.35}
            highlighted={lit('ns-kube-system')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[(WORKER_XS[0] + WORKER_XS[1]) / 2, 1.2, 0]}
            size={[5.6, 0.05, 3.8]}
            color={palette.yellow}
            opacity={0.35}
            highlighted={lit('ns-default')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* The café Pod sent from the API server to learn-worker */}
      {request ? (
        <>
          <Block
            position={[(CP_X + 0.7 + WORKER_XS[0]) / 2, 0.9, 1.4]}
            size={[WORKER_XS[0] - (CP_X + 0.7), 0.12, 0.12]}
            color={palette.yellow}
            highlighted={lit('request-link')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[WORKER_XS[0] - 0.3, 0.8, -0.2]}
            size={[0.9, 1, 0.9]}
            color={palette.pink}
            highlighted={lit('cafe-pod')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
