import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './why-containers.meta';

/**
 * Docker · Why Containers? — a laptop, a server and a cloud. Copied on its
 * own, the app's dependencies spill everywhere; sealed in a container, the
 * same bundle sits identically on all three, sharing each computer's kernel.
 */

const LAPTOP: Vec3 = [-3, 0.25, 0];
const SERVER: Vec3 = [3, 0.9, 0];
const CLOUD: Vec3 = [0, 3.3, -2];

/** Top surfaces where bundles sit. */
const ON_LAPTOP: Vec3 = [LAPTOP[0], 0.55, 0];
const ON_SERVER: Vec3 = [SERVER[0], 1.85, 0];
const ON_CLOUD: Vec3 = [CLOUD[0], 3.75, CLOUD[2]];

/** Wrong-version dependencies lying around the server (Step 1). */
const SPILLED: readonly Vec3[] = [
  [1.7, 0.2, 1.2],
  [4.3, 0.2, 1.0],
  [3.8, 0.2, -1.3],
  [1.9, 0.2, -0.8],
  [2.6, 0.2, 1.5],
];

interface BundleProps {
  at: Vec3;
  scale?: number;
  sealed: boolean;
  highlightApp: boolean;
  highlightContainer: boolean;
  reducedMotion: boolean;
}

/** The app with its dependencies stacked on top, optionally sealed in a container. */
function Bundle({ at, scale = 1, sealed, highlightApp, highlightContainer, reducedMotion }: BundleProps) {
  const s = scale;
  return (
    <>
      <Block
        position={[at[0], at[1] + 0.25 * s, at[2]]}
        size={[0.6 * s, 0.5 * s, 0.6 * s]}
        color={palette.violet}
        highlighted={highlightApp}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[at[0], at[1] + 0.7 * s, at[2]]}
        size={[0.5 * s, 0.4 * s, 0.5 * s]}
        color={palette.orange}
        highlighted={highlightApp}
        reducedMotion={reducedMotion}
      />
      {sealed ? (
        <Block
          position={[at[0], at[1] + 0.5 * s, at[2]]}
          size={[1.1 * s, 1.1 * s, 1.1 * s]}
          color={palette.pink}
          opacity={0.35}
          highlighted={highlightContainer}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

/** A flat cloud made of overlapping puffs. */
function Cloud({ highlighted }: { highlighted: boolean }) {
  const puffs: readonly [Vec3, number][] = [
    [[-0.9, 0, 0], 0.7],
    [[0, 0.15, 0], 0.85],
    [[0.9, 0, 0], 0.7],
    [[0.4, -0.1, 0.4], 0.6],
    [[-0.4, -0.1, -0.4], 0.6],
  ];
  return (
    <group position={[...CLOUD]}>
      {puffs.map(([p, r], i) => (
        <mesh key={i} position={[...p]} castShadow>
          <sphereGeometry args={[r, 24, 16]} />
          <meshStandardMaterial
            color="#eef2fb"
            emissive={highlighted ? '#ffe066' : '#000000'}
            emissiveIntensity={highlighted ? 0.35 : 0}
            roughness={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const broken = stepId === 'works-on-my-machine';
  const packed = stepId === 'pack-it' || stepId === 'ship-it' || stepId === 'share-the-computer';
  const everywhere = stepId === 'ship-it' || stepId === 'share-the-computer';
  const shared = stepId === 'share-the-computer';
  const bundle = { reducedMotion, highlightApp: highlight.has('app'), highlightContainer: highlight.has('container') };
  return (
    <>
      <Lights />
      <Floor />
      <Block
        position={LAPTOP}
        size={[2.4, 0.5, 1.6]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={SERVER}
        size={[2, 1.8, 1.6]}
        color={palette.teal}
        highlighted={highlight.has('server')}
        reducedMotion={reducedMotion}
      />
      <Cloud highlighted={highlight.has('cloud')} />

      {/* The app on the laptop: loose at first, then sealed in a container. */}
      <Bundle at={ON_LAPTOP} sealed={packed} {...bundle} />

      {/* Step 1: a copy of the app on the server without its dependencies, which lie spilled around. */}
      {broken ? (
        <>
          <Block
            position={[ON_SERVER[0], ON_SERVER[1] + 0.25, 0]}
            size={[0.6, 0.5, 0.6]}
            color={palette.violet}
            highlighted={highlight.has('app')}
            reducedMotion={reducedMotion}
          />
          {SPILLED.map((p, i) => (
            <Block
              key={i}
              position={p}
              size={[0.4, 0.4, 0.4]}
              color={palette.orange}
              highlighted={highlight.has('loose')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}

      {/* The same container on the cloud, and on the server (three of them, sharing its kernel, in the last Step). */}
      {everywhere ? <Bundle at={ON_CLOUD} sealed {...bundle} /> : null}
      {everywhere && !shared ? <Bundle at={ON_SERVER} sealed {...bundle} /> : null}
      {shared ? (
        <>
          <Block
            position={[SERVER[0], 1.86, 0]}
            size={[1.9, 0.12, 1.5]}
            color={palette.yellow}
            highlighted={highlight.has('kernel')}
            reducedMotion={reducedMotion}
          />
          {[-0.6, 0, 0.6].map((x) => (
            <Bundle key={x} at={[SERVER[0] + x, 1.92, 0]} scale={0.5} sealed {...bundle} />
          ))}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
