import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './entities-and-value-objects.meta';

/**
 * Domain-Driven Design · Entities & Value Objects — customer C42 stands on the left with a yellow name
 * badge and a loyalty card; three gold coins of equal value lie on the right. A pink sliver (the float's
 * fraction of a penny) vanishes, two coins swap places, and a glass cover comes down over them. Then the
 * customer moves on in a new shirt with more stamps, while the badge stays the same.
 */

/** Each coin's spot, and where it goes once the first two have swapped places. */
const COINS: { home: Vec3; swapped: Vec3 }[] = [
  { home: [1.6, 0.07, 0], swapped: [2.6, 0.07, 0] },
  { home: [2.6, 0.07, 0], swapped: [1.6, 0.07, 0] },
  { home: [3.6, 0.07, 0], swapped: [3.6, 0.07, 0] },
];
const GLASS_DOWN: Vec3 = [2.6, 0.45, 0];
const GLASS_UP: Vec3 = [2.6, 4.2, 0];

const SWAPPED = new Set(['value-objects', 'rules-inside-values', 'entities', 'which-is-which']);
const COVERED = new Set(['rules-inside-values', 'entities', 'which-is-which']);
const LATER = new Set(['entities', 'which-is-which']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const sliver = stepId === 'a-penny-out';
  const swapped = stepId !== null && SWAPPED.has(stepId);
  const covered = stepId !== null && COVERED.has(stepId);
  const later = stepId !== null && LATER.has(stepId);

  // The customer moves a little to the left as the days pass; the badge goes with them.
  const x = later ? -2.9 : -2;
  const shirt = later ? palette.violet : palette.teal;
  const stampCount = later ? 5 : 1;

  return (
    <>
      <Lights />
      <Floor />

      {/* Customer C42: legs, a shirt and a head */}
      <Block position={[x, 0.35, 0]} size={[0.55, 0.7, 0.35]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[x, 1.05, 0]}
        size={[0.75, 0.75, 0.42]}
        color={shirt}
        highlighted={highlight.has('customer')}
        reducedMotion={reducedMotion}
      />
      <Block position={[x, 1.7, 0]} size={[0.45, 0.45, 0.45]} color="#f2c9a0" reducedMotion={reducedMotion} />

      {/* The name badge: the customer's identity, the same in every shot */}
      <Block
        position={[x - 0.15, 1.2, 0.23]}
        size={[0.28, 0.16, 0.04]}
        color={palette.yellow}
        highlighted={highlight.has('badge')}
        reducedMotion={reducedMotion}
      />

      {/* The loyalty card held out in front, with its stamps */}
      <Block position={[x + 0.65, 0.95, 0.35]} size={[0.6, 0.04, 0.4]} color="#ffffff" reducedMotion={reducedMotion} />
      {Array.from({ length: 5 }, (_, i) => (
        <Block
          key={`stamp-${i}`}
          position={[x + 0.43 + (i % 3) * 0.22, i < stampCount ? 0.99 : 0.9, 0.27 + Math.floor(i / 3) * 0.16]}
          size={[0.12, 0.03, 0.12]}
          color={palette.violet}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Three gold coins of equal value */}
      {/* The first two coins trade places once Money is a value object. */}
      {COINS.map((coin, i) => (
        <Block
          key={`coin-${i}`}
          position={swapped ? coin.swapped : coin.home}
          size={[0.7, 0.14, 0.7]}
          color={palette.yellow}
          highlighted={highlight.has('coins')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The float's fraction of a penny: a tiny pink sliver beside the coins */}
      <Block
        position={sliver ? [4.25, 0.06, 0.2] : [4.25, -0.6, 0.2]}
        size={[0.12, 0.12, 0.3]}
        color={palette.pink}
        highlighted={highlight.has('sliver')}
        reducedMotion={reducedMotion}
      />

      {/* A glass cover: value objects never change */}
      <Block
        position={covered ? GLASS_DOWN : GLASS_UP}
        size={[3.2, 0.9, 1.2]}
        color="#dff4ff"
        opacity={0.3}
        highlighted={highlight.has('glass')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
