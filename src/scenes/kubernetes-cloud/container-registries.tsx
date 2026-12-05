import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './container-registries.meta';

/**
 * Kubernetes in the Cloud · Container Registries — your computer on the left
 * holds the café image; three cloud registries stand in a column on the right
 * (teal Artifact Registry, orange ECR, violet ACR). Each push draws a line and
 * puts a copy of the image on that registry; then a cluster appears beside
 * each registry and pulls from it.
 */

const STEPS = [
  'why-a-cloud-registry',
  'get-ready',
  'artifact-registry',
  'amazon-ecr',
  'azure-acr',
  'how-clusters-pull',
  'clean-up',
] as const;

const LAPTOP_X = -3.5;
const REGISTRY_X = 1.5;
const CLUSTER_X = 4.6;
const JOIN_X = -0.8;

interface Registry {
  id: 'ar' | 'ecr' | 'acr';
  cluster: 'gke' | 'eks' | 'aks';
  z: number;
  color: string;
  /** Index of the Step that pushes to this registry. */
  pushedAt: number;
}

const REGISTRIES: readonly Registry[] = [
  { id: 'ar', cluster: 'gke', z: -2.5, color: palette.teal, pushedAt: 2 },
  { id: 'ecr', cluster: 'eks', z: 0, color: palette.orange, pushedAt: 3 },
  { id: 'acr', cluster: 'aks', z: 2.5, color: palette.violet, pushedAt: 4 },
];

interface LineProps {
  highlighted: boolean;
  reducedMotion: boolean;
  color: string;
  y: number;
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

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const cleanUp = stepId === 'clean-up';
  const showChip = index >= 1 && !cleanUp;
  const showClusters = index >= 5 && !cleanUp;
  const r = { reducedMotion };

  return (
    <>
      <Lights />
      <Floor size={16} />
      {/* Your computer, with the café image on it */}
      <Block
        position={[LAPTOP_X, 0.15, 0]}
        size={[3, 0.3, 3]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        {...r}
      />
      <Block
        position={[LAPTOP_X, 0.8, 0]}
        size={[1, 1, 1]}
        color={palette.pink}
        highlighted={highlight.has('image')}
        {...r}
      />
      {/* Built for amd64: a chip on top of the image */}
      {showChip ? (
        <Block
          position={[LAPTOP_X, 1.38, 0]}
          size={[0.5, 0.12, 0.5]}
          color={palette.yellow}
          highlighted={highlight.has('chip')}
          {...r}
        />
      ) : null}
      {cleanUp
        ? null
        : REGISTRIES.map((registry) => {
            const pushed = index >= registry.pushedAt;
            const pushId = `push-${registry.id}`;
            return (
              <group key={registry.id}>
                {/* The registry: see-through until something is pushed to it */}
                <Block
                  position={[REGISTRY_X, 0.15, registry.z]}
                  size={[2.4, 0.3, 2]}
                  color={registry.color}
                  opacity={pushed ? 1 : 0.45}
                  highlighted={highlight.has(registry.id)}
                  {...r}
                />
                {pushed ? (
                  <>
                    {/* A copy of the image in the registry */}
                    <Block
                      position={[REGISTRY_X, 0.7, registry.z]}
                      size={[0.8, 0.8, 0.8]}
                      color={palette.pink}
                      highlighted={highlight.has(`${registry.id}-image`)}
                      {...r}
                    />
                    {/* docker push: computer → registry */}
                    <LineX
                      z={0.6 * (registry.pushedAt - 3)}
                      from={LAPTOP_X + 1.5}
                      to={JOIN_X}
                      y={0.35}
                      color={registry.color}
                      highlighted={highlight.has(pushId)}
                      {...r}
                    />
                    {registry.z !== 0 ? (
                      <LineZ
                        x={JOIN_X}
                        from={0.6 * (registry.pushedAt - 3)}
                        to={registry.z}
                        y={0.35}
                        color={registry.color}
                        highlighted={highlight.has(pushId)}
                        {...r}
                      />
                    ) : null}
                    <LineX
                      z={registry.z}
                      from={JOIN_X}
                      to={REGISTRY_X - 1.2}
                      y={0.35}
                      color={registry.color}
                      highlighted={highlight.has(pushId)}
                      {...r}
                    />
                  </>
                ) : null}
                {showClusters ? (
                  <>
                    {/* A cluster in the same region, pulling from the registry */}
                    <Block
                      position={[CLUSTER_X, 0.3, registry.z]}
                      size={[2, 0.6, 1.6]}
                      color={palette.yellow}
                      highlighted={highlight.has(registry.cluster)}
                      {...r}
                    />
                    <LineX
                      z={registry.z}
                      from={REGISTRY_X + 1.2}
                      to={CLUSTER_X - 1}
                      y={0.35}
                      color={registry.color}
                      highlighted={highlight.has(`pull-${registry.cluster}`)}
                      {...r}
                    />
                  </>
                ) : null}
              </group>
            );
          })}
    </>
  );
}

export default defineScene({ ...meta, Model });
