import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './managed-kubernetes-explained.meta';

/**
 * Kubernetes in the Cloud · Managed Kubernetes Explained — first a single
 * self-run Node holding the whole control plane, then that Node becomes the
 * provider's platform behind a see-through wall, with three control-plane
 * copies, while your worker Nodes, Pods and node pool sit on the other side.
 */

const STEPS = [
  'who-runs-it',
  'control-plane-chores',
  'managed-kubernetes',
  'shared-responsibility',
  'node-choices',
  'paying-and-upgrading',
  'tidy-up',
] as const;

const CP_X = -3.6;
const WALL_X = -1.2;
const WORKER_XS = [0.4, 2.8, 5.2] as const;
const COPY_XS = [CP_X - 1.1, CP_X, CP_X + 1.1] as const;
const WHITE = '#ffffff';

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const tidy = stepId === 'tidy-up';
  const selfRun = index === 0 || index === 1;
  const managed = index >= 2 && !tidy;
  const chores = stepId === 'control-plane-chores';
  const nodePool = index >= 4 && !tidy;
  const versions = stepId === 'paying-and-upgrading';
  const lit = (id: string) => highlight.has(id);
  const r = { reducedMotion };

  return (
    <>
      <Lights />
      <Floor />
      {selfRun ? (
        <>
          {/* The single learn-concepts Node, holding the whole control plane */}
          <Block
            position={[CP_X, 0.15, 0]}
            size={[3.8, 0.3, 4]}
            color={palette.slate}
            highlighted={lit('own-node')}
            {...r}
          />
          <Block
            position={[CP_X, 0.95, 1]}
            size={[1.2, 1.3, 0.8]}
            color={palette.yellow}
            highlighted={lit('api-server')}
            {...r}
          />
          <Block
            position={[CP_X - 1.2, 0.7, -0.9]}
            size={[0.8, 0.8, 0.8]}
            color={palette.teal}
            highlighted={lit('etcd')}
            {...r}
          />
          <Block
            position={[CP_X, 0.7, -0.9]}
            size={[0.8, 0.8, 0.8]}
            color={palette.orange}
            highlighted={lit('scheduler')}
            {...r}
          />
          <Block
            position={[CP_X + 1.2, 0.7, -0.9]}
            size={[0.8, 0.8, 0.8]}
            color={palette.violet}
            highlighted={lit('controller-manager')}
            {...r}
          />
          {chores ? (
            <>
              {/* Certificates: thin white cards beside each part */}
              {[CP_X - 1.2, CP_X, CP_X + 1.2].map((x) => (
                <Block
                  key={x}
                  position={[x + 0.5, 0.6, -0.4]}
                  size={[0.3, 0.45, 0.05]}
                  color={WHITE}
                  highlighted={lit('certificates')}
                  {...r}
                />
              ))}
              <Block
                position={[CP_X + 0.8, 0.8, 1.5]}
                size={[0.3, 0.45, 0.05]}
                color={WHITE}
                highlighted={lit('certificates')}
                {...r}
              />
            </>
          ) : null}
        </>
      ) : null}
      {managed ? (
        <>
          {/* The provider's platform, with three control-plane copies */}
          <Block
            position={[CP_X, 0.15, 0]}
            size={[3.8, 0.3, 4]}
            color={palette.violet}
            highlighted={lit('provider-platform')}
            {...r}
          />
          {COPY_XS.map((x) => (
            <group key={x}>
              <Block position={[x, 0.8, 0.8]} size={[0.8, 1, 0.8]} color={palette.yellow} {...r} />
              <Block position={[x, 0.6, -0.7]} size={[0.8, 0.6, 0.8]} color={palette.teal} {...r} />
              {versions ? (
                <Block
                  position={[x, 1.4, 0.8]}
                  size={[0.8, 0.2, 0.8]}
                  color={palette.orange}
                  highlighted={lit('version-control-plane')}
                  {...r}
                />
              ) : null}
            </group>
          ))}
          {/* The see-through wall: the shared responsibility line */}
          <Block
            position={[WALL_X, 1, 0]}
            size={[0.1, 2, 4.4]}
            color={WHITE}
            opacity={0.35}
            highlighted={lit('wall')}
            {...r}
          />
          {/* Worker Nodes with café Pods */}
          {WORKER_XS.slice(0, nodePool ? 3 : 2).map((x, i) => (
            <group key={x}>
              <Block
                position={[x, 0.25, 0]}
                size={[2.1, 0.3, 3.6]}
                color={palette.slate}
                highlighted={lit(`worker-${i + 1}`)}
                {...r}
              />
              {i < 2 ? (
                <>
                  <Block
                    position={[x - 0.45, 0.75, -0.6]}
                    size={[0.7, 0.7, 0.7]}
                    color={palette.pink}
                    highlighted={lit('pods')}
                    {...r}
                  />
                  <Block
                    position={[x + 0.45, 0.75, 0.3]}
                    size={[0.7, 0.7, 0.7]}
                    color={palette.pink}
                    highlighted={lit('pods')}
                    {...r}
                  />
                </>
              ) : null}
              {versions ? (
                <Block
                  position={[x, 0.55, 1.6]}
                  size={[0.8, 0.3, 0.2]}
                  color={palette.yellow}
                  highlighted={lit('version-nodes')}
                  {...r}
                />
              ) : null}
            </group>
          ))}
          {/* kubectl and the kubelets talking to the API server */}
          <Block
            position={[(COPY_XS[2] + WORKER_XS[2]) / 2, 0.45, 1.95]}
            size={[WORKER_XS[2] - COPY_XS[2], 0.1, 0.1]}
            color={palette.slate}
            highlighted={lit('api-link')}
            {...r}
          />
          {nodePool ? (
            <Block
              position={[2.8, 0.05, 0]}
              size={[7.4, 0.1, 4.2]}
              color={palette.teal}
              highlighted={lit('node-pool')}
              {...r}
            />
          ) : null}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
