import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './versioning-and-breaking-changes.meta';

/**
 * API Design · Versioning & Breaking Changes — an old and a new delivery app call the café's API. First through one
 * door, getting an order card with a customer_id tab; the tab is swapped for a customer block and the old app
 * sinks; three signposts for where a version can go; two doors, v1 and v2, in front of one counter; and a setting
 * sun over v1 while the old app moves across to v2.
 */

const OLD_APP: Vec3 = [-3.4, 0, -1.4];
const NEW_APP: Vec3 = [-3.4, 0, 1.4];
const BUILDING: Vec3 = [2.6, 0, 0];

const TWO_DOORS = new Set(['v1-and-v2-side-by-side', 'deprecate-with-a-sunset-date']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const twoDoors = stepId !== null && TWO_DOORS.has(stepId);
  const broken = stepId === 'breaking-and-non-breaking';
  const signs = stepId === 'three-ways-to-version';
  const sunset = stepId === 'deprecate-with-a-sunset-date';
  // The card shows customer_id, except when the shape changed for everyone.
  const customerBlock = broken;

  const oldApp: Vec3 = sunset ? [-1.6, 0.4, 0.2] : [OLD_APP[0], broken ? 0.05 : 0.4, OLD_APP[2]];
  const doorX = BUILDING[0] - 1.25;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The two delivery apps: old (pink) and new (orange) */}
      <Block
        position={oldApp}
        size={[0.9, 0.8, 0.9]}
        color={palette.pink}
        highlighted={highlight.has('old-app')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[NEW_APP[0], 0.4, NEW_APP[2]]}
        size={[0.9, 0.8, 0.9]}
        color={palette.orange}
        highlighted={highlight.has('new-app')}
        reducedMotion={reducedMotion}
      />

      {/* The café's API: a building with a counter of orders behind its doors */}
      <Block
        position={[BUILDING[0], 0.9, BUILDING[2]]}
        size={[2.4, 1.8, 3.6]}
        color={palette.teal}
        opacity={0.55}
        highlighted={highlight.has('building')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[BUILDING[0] + 0.3, 0.35, 0]}
        size={[1.2, 0.7, 2.6]}
        color={palette.slate}
        highlighted={highlight.has('counter')}
        reducedMotion={reducedMotion}
      />

      {/* One door before versioning; two doors, v1 and v2, after */}
      <Block
        position={[doorX, twoDoors ? -1.4 : 0.6, 0]}
        size={[0.12, 1.2, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('door')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[doorX, twoDoors ? 0.6 : -1.4, -1]}
        size={[0.12, 1.2, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('door-v1')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[doorX, twoDoors ? 0.6 : -1.4, 1]}
        size={[0.12, 1.2, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('door-v2')}
        reducedMotion={reducedMotion}
      />

      {/* The order card on the counter, with a small customer_id tab or a bigger customer block */}
      <Block
        position={[BUILDING[0] + 0.3, 0.8, 0]}
        size={[0.9, 0.12, 0.7]}
        color="#fff7ea"
        highlighted={highlight.has('card')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[BUILDING[0] - 0.05, customerBlock ? -1 : 0.95, -0.2]}
        size={[0.2, 0.18, 0.2]}
        color={palette.yellow}
        highlighted={highlight.has('card')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[BUILDING[0] + 0.3, customerBlock || twoDoors ? 1.05 : -1, 0.15]}
        size={[0.6, 0.3, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('card')}
        reducedMotion={reducedMotion}
      />

      {/* Three signposts: URL (tallest, the café's choice), header and media type */}
      {[
        { z: -1.6, height: 2.2 },
        { z: 0, height: 1.4 },
        { z: 1.6, height: 1.4 },
      ].map(({ z, height }) => (
        <Block
          key={`sign-${z}`}
          position={[-0.4, signs ? height / 2 : -height, z]}
          size={[0.16, height, 0.16]}
          color={palette.slate}
          highlighted={highlight.has('signs')}
          reducedMotion={reducedMotion}
        />
      ))}
      {[-1.6, 0, 1.6].map((z, n) => (
        <Block
          key={`sign-board-${z}`}
          position={[-0.4, signs ? (n === 0 ? 2.2 : 1.4) : -2, z]}
          size={[0.1, 0.4, 0.9]}
          color={n === 0 ? palette.yellow : '#fff7ea'}
          highlighted={highlight.has('signs')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The setting sun over the v1 door */}
      <Block
        position={[doorX, sunset ? 1.9 : -2, -1]}
        size={[0.5, 0.5, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('sunset')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
