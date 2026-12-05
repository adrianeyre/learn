import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './registries-and-tags.meta';

/**
 * Docker · Registries & Tags — your computer (left) and a registry (right).
 * Images are boxes and tags are flat labels on top. The café image is tagged
 * for the registry, pushed, pulled back, joined by version 1.1 and pinned by
 * its digest; at the end only learn-cafe:1.0 is left.
 */

const STEPS = [
  'where-images-live',
  'read-an-image-name',
  'run-a-registry',
  'tag-and-push',
  'pull-it-back',
  'versions-and-digests',
  'tidy-up',
] as const;

const HOST_X = -3;
const REGISTRY_X = 3;
const CRATE = 1.1;
const CRATE_Y = 0.3 + CRATE / 2;
const TAG_Y = 0.3 + CRATE + 0.06;

/** A flat label lying on top of an image box. `level` stacks several tags. */
function Tag({
  at,
  level,
  color,
  highlighted,
  reducedMotion,
}: {
  at: Vec3;
  level: number;
  color: string;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  return (
    <Block
      position={[at[0], TAG_Y + level * 0.14, at[2]]}
      size={[0.9, 0.1, 0.45]}
      color={color}
      highlighted={highlighted}
      reducedMotion={reducedMotion}
    />
  );
}

/** One image: a box standing on a platform. */
function Crate({
  at,
  color,
  highlighted,
  reducedMotion,
}: {
  at: Vec3;
  color: string;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  return (
    <Block
      position={at}
      size={[CRATE, CRATE, CRATE]}
      color={color}
      highlighted={highlighted}
      reducedMotion={reducedMotion}
    />
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const tidy = stepId === 'tidy-up';
  const publicRegistry = index <= 1;
  const showNameParts = stepId === 'read-an-image-name';
  const ownRegistry = index >= 2 && !tidy;
  const pushed = index >= 3 && !tidy;
  const secondVersion = index >= 5 && !tidy;

  const cafe: Vec3 = [HOST_X - 0.8, CRATE_Y, 0];
  const cafe11: Vec3 = [HOST_X + 0.9, CRATE_Y, 0];
  const remote10: Vec3 = [REGISTRY_X - 0.8, CRATE_Y, 0];
  const remote11: Vec3 = [REGISTRY_X + 0.9, CRATE_Y, 0];
  const h = (id: string) => highlight.has(id);

  return (
    <>
      <Lights />
      <Floor />
      {/* Your computer (the host) */}
      <Block
        position={[HOST_X, 0.15, 0]}
        size={[4.6, 0.3, 3.6]}
        color={palette.slate}
        highlighted={h('host')}
        reducedMotion={reducedMotion}
      />
      {/* The café image, learn-cafe:1.0, with its yellow tag */}
      <Crate at={cafe} color={palette.orange} highlighted={h('cafe')} reducedMotion={reducedMotion} />
      <Tag at={cafe} level={0} color={palette.yellow} highlighted={h('cafe')} reducedMotion={reducedMotion} />

      {/* The registry: Docker Hub at first, then your own private registry */}
      {!tidy ? (
        <Block
          position={[REGISTRY_X, 0.15, 0]}
          size={[4.6, 0.3, 3.6]}
          color={palette.violet}
          opacity={0.8}
          highlighted={h('registry')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {publicRegistry ? (
        <>
          <Crate
            at={[REGISTRY_X - 0.9, CRATE_Y, -0.6]}
            color={palette.teal}
            highlighted={false}
            reducedMotion={reducedMotion}
          />
          <Crate
            at={[REGISTRY_X + 0.9, CRATE_Y, 0.4]}
            color={palette.pink}
            highlighted={false}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* An image name split into its parts: host / namespace / repository : tag */}
      {showNameParts ? (
        <>
          {[palette.violet, palette.teal, palette.orange, palette.yellow].map((color, i) => (
            <Block
              key={color}
              position={[HOST_X - 1.5 + i, 2.6, 0]}
              size={[0.9, 0.45, 0.3]}
              color={color}
              highlighted={h('name-parts')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}

      {/* Host port 5001: the way into your own registry */}
      {ownRegistry ? (
        <Block
          position={[REGISTRY_X, 0.45, 2]}
          size={[0.7, 0.3, 0.4]}
          color={palette.yellow}
          highlighted={h('port')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Tagged for the registry, pushed, and pulled back */}
      {pushed ? (
        <>
          <Tag at={cafe} level={1} color={palette.teal} highlighted={h('new-tag')} reducedMotion={reducedMotion} />
          {/* The push and pull path between the two platforms */}
          <Block
            position={[0, 0.5, 0]}
            size={[1.4, 0.12, 0.3]}
            color={palette.slate}
            highlighted={h('path')}
            reducedMotion={reducedMotion}
          />
          {/* The copy in the registry, tagged 1.0 and latest, with its digest */}
          <Crate at={remote10} color={palette.orange} highlighted={h('pushed')} reducedMotion={reducedMotion} />
          <Tag at={remote10} level={0} color={palette.yellow} highlighted={h('pushed')} reducedMotion={reducedMotion} />
          <Tag at={remote10} level={1} color={palette.pink} highlighted={h('latest')} reducedMotion={reducedMotion} />
        </>
      ) : null}

      {/* Version 1.1 on both sides, and each registry image's digest */}
      {secondVersion ? (
        <>
          <Crate at={cafe11} color={palette.violet} highlighted={h('v11')} reducedMotion={reducedMotion} />
          <Tag at={cafe11} level={0} color={palette.yellow} highlighted={h('v11')} reducedMotion={reducedMotion} />
          <Crate at={remote11} color={palette.violet} highlighted={h('v11')} reducedMotion={reducedMotion} />
          <Tag at={remote11} level={0} color={palette.yellow} highlighted={h('v11')} reducedMotion={reducedMotion} />
          {[remote10, remote11].map((at) => (
            <Block
              key={at[0]}
              position={[at[0], CRATE_Y, CRATE / 2 + 0.05]}
              size={[0.5, 0.5, 0.1]}
              color={palette.teal}
              highlighted={h('digest')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
