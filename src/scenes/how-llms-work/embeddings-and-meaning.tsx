import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './embeddings-and-meaning.meta';

/**
 * How LLMs Work · Embeddings & Meaning — the café's fifteen menu items as small cubes, placed by meaning: drinks on
 * the left, cakes on the right, nut items in front of the cakes and savoury food at the back. It's a 3D sketch of
 * the Practice Model's 8 dimensions, not an exact plot. Dotted arrows from a centre point are embeddings; yellow
 * cubes are customers' searches. The items start violet, then take their group's colour.
 */

type Group = 'drinks' | 'cakes' | 'nuts' | 'savoury';

interface Item {
  id: string;
  at: Vec3;
  group: Group;
}

const ITEMS: readonly Item[] = [
  { id: 'latte', at: [-3.2, 0.9, 0.2], group: 'drinks' },
  { id: 'flat-white', at: [-3.0, 1.05, -0.3], group: 'drinks' },
  { id: 'cappuccino', at: [-3.6, 0.8, -0.1], group: 'drinks' },
  { id: 'mocha', at: [-2.4, 1.4, 0.1], group: 'drinks' },
  { id: 'hot-chocolate', at: [-2.0, 1.6, 0.6], group: 'drinks' },
  { id: 'tea', at: [-4.3, 0.6, 0.7], group: 'drinks' },
  { id: 'lemon-drizzle-cake', at: [2.0, 1.6, -0.7], group: 'cakes' },
  { id: 'brownie', at: [1.4, 1.9, -0.2], group: 'cakes' },
  { id: 'vegan-brownie', at: [1.1, 1.6, -0.8], group: 'cakes' },
  { id: 'flapjack', at: [1.8, 1.2, -1.1], group: 'cakes' },
  { id: 'carrot-cake', at: [2.6, 1.3, 1.3], group: 'nuts' },
  { id: 'banana-bread', at: [2.1, 1.0, 1.8], group: 'nuts' },
  { id: 'almond-croissant', at: [3.1, 1.0, 1.8], group: 'nuts' },
  { id: 'cheese-toastie', at: [0.8, 0.6, -2.6], group: 'savoury' },
  { id: 'soup-of-the-day', at: [-0.5, 0.5, -2.8], group: 'savoury' },
];

const GROUP_COLOUR: Record<Group, string> = {
  drinks: palette.teal,
  cakes: palette.orange,
  nuts: palette.pink,
  savoury: palette.slate,
};

const ORIGIN: Vec3 = [0, 0.15, 0];
const DOTS = 8;
const HIDDEN_Y = -2;

const SWEET_FRUIT: Vec3 = [1.55, 1.95, -0.95];
const WITHOUT_NUTS: Vec3 = [2.6, 1.15, 1.75];

const ORDER = [
  'meaning-as-numbers',
  'reading-an-embedding',
  'cosine-similarity',
  'searching-by-meaning',
  'what-embeddings-are-good-for',
  'the-limits',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

function itemAt(id: string): Vec3 {
  return ITEMS.find((item) => item.id === id)?.at ?? ORIGIN;
}

/** A dotted arrow from the centre to a point: an embedding as a direction. */
function Arrow({
  to,
  shown,
  highlighted,
  reducedMotion,
}: {
  to: Vec3;
  shown: boolean;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  return (
    <>
      {Array.from({ length: DOTS }, (_, i) => {
        const t = (i + 1) / (DOTS + 1);
        const point: Vec3 = [
          ORIGIN[0] + (to[0] - ORIGIN[0]) * t,
          shown ? ORIGIN[1] + (to[1] - ORIGIN[1]) * t : HIDDEN_Y,
          ORIGIN[2] + (to[2] - ORIGIN[2]) * t,
        ];
        return (
          <Block
            key={i}
            position={point}
            size={[0.09, 0.09, 0.09]}
            color={palette.yellow}
            highlighted={highlighted}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const items = reached(stepId, 'meaning-as-numbers');
  const oneArrow = stepId === 'reading-an-embedding';
  const threeArrows = stepId === 'cosine-similarity';
  const search = reached(stepId, 'searching-by-meaning');
  const coloured = reached(stepId, 'what-embeddings-are-good-for');
  const withoutNuts = reached(stepId, 'the-limits');

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The centre point every embedding arrow starts from */}
      <Block
        position={[ORIGIN[0], oneArrow || threeArrows ? ORIGIN[1] : HIDDEN_Y, ORIGIN[2]]}
        size={[0.25, 0.25, 0.25]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* The menu items, placed by meaning */}
      {ITEMS.map((item) => (
        <Block
          key={item.id}
          position={[item.at[0], items ? item.at[1] : HIDDEN_Y, item.at[2]]}
          size={[0.4, 0.4, 0.4]}
          color={coloured ? GROUP_COLOUR[item.group] : palette.violet}
          highlighted={
            highlight.has(item.id) || highlight.has('items') || highlight.has('groups') || highlight.has(item.group)
          }
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Embeddings as arrows: the latte alone, then the latte, flat white and carrot cake to compare */}
      <Arrow
        to={itemAt('latte')}
        shown={oneArrow || threeArrows}
        highlighted={highlight.has('arrow-latte')}
        reducedMotion={reducedMotion}
      />
      <Arrow
        to={itemAt('flat-white')}
        shown={threeArrows}
        highlighted={highlight.has('arrow-flat-white')}
        reducedMotion={reducedMotion}
      />
      <Arrow
        to={itemAt('carrot-cake')}
        shown={threeArrows}
        highlighted={highlight.has('arrow-carrot-cake')}
        reducedMotion={reducedMotion}
      />

      {/* Customers' searches */}
      <Block
        position={[SWEET_FRUIT[0], search ? SWEET_FRUIT[1] : HIDDEN_Y, SWEET_FRUIT[2]]}
        size={[0.3, 0.3, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('search')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[WITHOUT_NUTS[0], withoutNuts ? WITHOUT_NUTS[1] : HIDDEN_Y, WITHOUT_NUTS[2]]}
        size={[0.3, 0.3, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('without-nuts')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
