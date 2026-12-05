import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './what-is-software-architecture.meta';

/**
 * Software Architecture Styles · What Is Software Architecture? — the café's app as a room. Violet load-bearing walls
 * never move; orange tables, teal chairs and a yellow menu board slide about freely. Then one grey box, the single
 * tangled file, turns to glass to show six parts jumbled inside, white order cubes reach every one of them, the parts
 * line up in a neat row, and a balance weighs what a style gains against what it costs.
 */

const BELOW = -1.5;

// The load-bearing walls: one program, one shared database, HTTP and JSON, and Python with SQLite (the pillar).
const WALLS: { position: Vec3; size: Vec3 }[] = [
  { position: [0, 1.25, -3], size: [7.4, 2.5, 0.4] },
  { position: [-3.5, 1.25, -0.4], size: [0.4, 2.5, 4.8] },
  { position: [3.5, 1.25, -0.4], size: [0.4, 2.5, 4.8] },
  { position: [0, 1.25, -1.6], size: [0.5, 2.5, 0.5] },
];

// Furniture: [where it starts, where it's moved to] — easy to rearrange.
const FURNITURE: { from: Vec3; to: Vec3; size: Vec3; color: string }[] = [
  { from: [-2, 0.4, 0.2], to: [1.8, 0.4, 1], size: [1, 0.8, 1], color: palette.orange },
  { from: [1.8, 0.4, 0.2], to: [-1.9, 0.4, 1.2], size: [1, 0.8, 1], color: palette.orange },
  { from: [-2, 0.3, 1.2], to: [1.1, 0.3, 1.9], size: [0.5, 0.6, 0.5], color: palette.teal },
  { from: [1.8, 0.3, 1.2], to: [-1, 0.3, 0.3], size: [0.5, 0.6, 0.5], color: palette.teal },
  { from: [-1.2, 0.3, 0.2], to: [2.6, 0.3, 0.2], size: [0.5, 0.6, 0.5], color: palette.teal },
  { from: [-2.4, 1.3, -2.6], to: [2.2, 1.3, -2.6], size: [1.2, 0.8, 0.1], color: palette.yellow },
];

// The six parts: jumbled inside the one file, then in a neat row.
const PARTS: { id: string; tangled: Vec3; row: Vec3; size: Vec3; color: string }[] = [
  { id: 'web', tangled: [-0.6, 0.35, 0.3], row: [-2.6, 0.3, 0.5], size: [0.7, 0.6, 0.7], color: '#ffffff' },
  { id: 'menu', tangled: [0.55, 0.45, 0.2], row: [-1.6, 0.3, 0.5], size: [0.7, 0.6, 0.7], color: palette.yellow },
  { id: 'ordering', tangled: [0.05, 1.0, 0.25], row: [-0.6, 0.3, 0.5], size: [0.7, 0.6, 0.7], color: palette.orange },
  { id: 'loyalty', tangled: [-0.55, 1.2, -0.3], row: [0.4, 0.3, 0.5], size: [0.7, 0.6, 0.7], color: palette.pink },
  { id: 'supplies', tangled: [0.7, 1.25, -0.25], row: [1.4, 0.3, 0.5], size: [0.7, 0.6, 0.7], color: palette.teal },
  { id: 'database', tangled: [0, 0.35, -0.45], row: [2.65, 0.4, 0.5], size: [1.1, 0.8, 0.8], color: palette.slate },
];

// One white order cube beside each part the order touches: menu, ordering, loyalty and supplies.
const ORDER_AT = ['menu', 'ordering', 'loyalty', 'supplies'];

const APP: Vec3 = [0, 0.95, 0];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const moved = stepId === 'decisions-hard-to-change';
  const furniture = stepId === null || stepId === 'decisions-hard-to-change';
  const box =
    stepId === 'get-the-practice-repo' ||
    stepId === 'read-the-tangled-app' ||
    stepId === 'one-order-touches-everything';
  const glass = stepId === 'read-the-tangled-app' || stepId === 'one-order-touches-everything';
  const tangled = glass;
  const row = stepId === 'list-the-parts' || stepId === 'trade-offs-not-fashion';
  const ordering = stepId === 'one-order-touches-everything';
  const balance = stepId === 'trade-offs-not-fashion';

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The load-bearing walls never move */}
      {WALLS.map((wall) => (
        <Block
          key={`wall-${wall.position.join(',')}`}
          position={wall.position}
          size={wall.size}
          color={palette.violet}
          highlighted={highlight.has('walls')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Furniture slides about freely */}
      {FURNITURE.map((item) => {
        const at = moved ? item.to : item.from;
        return (
          <Block
            key={`furniture-${item.from.join(',')}`}
            position={furniture ? at : [at[0], BELOW, at[2]]}
            size={item.size}
            color={item.color}
            highlighted={highlight.has('furniture')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The café's single file: a plain grey box, then glass to show the tangle inside */}
      <Block
        position={box ? APP : [APP[0], -2.5, APP[2]]}
        size={[2.6, 1.9, 1.8]}
        color="#8a8fa0"
        opacity={glass ? 0.3 : 1}
        highlighted={highlight.has('app')}
        reducedMotion={reducedMotion}
      />

      {/* The six parts, jumbled inside the file or set out in a row */}
      {PARTS.map((part) => {
        const at = row ? part.row : part.tangled;
        return (
          <Block
            key={`part-${part.id}`}
            position={tangled || row ? at : [at[0], BELOW, at[2]]}
            size={part.size}
            color={part.color}
            highlighted={highlight.has('parts')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* One order reaches every part */}
      {PARTS.filter((part) => ORDER_AT.includes(part.id)).map((part) => {
        const at: Vec3 = [part.tangled[0] + 0.15, part.tangled[1] + 0.25, part.tangled[2] + 0.75];
        return (
          <Block
            key={`order-${part.id}`}
            position={ordering ? at : [at[0], BELOW, at[2]]}
            size={[0.22, 0.22, 0.22]}
            color="#ffffff"
            highlighted={highlight.has('order')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* A balance: what a style gains (teal) against what it costs (orange) */}
      <Block
        position={balance ? [0, 0.45, 2.4] : [0, BELOW, 2.4]}
        size={[0.25, 0.9, 0.25]}
        color={palette.slate}
        highlighted={highlight.has('balance')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={balance ? [0, 0.95, 2.4] : [0, BELOW, 2.4]}
        size={[3.2, 0.1, 0.3]}
        color={palette.slate}
        highlighted={highlight.has('balance')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={balance ? [-1.3, 1.25, 2.4] : [-1.3, BELOW, 2.4]}
        size={[0.6, 0.5, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('balance')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={balance ? [1.3, 1.25, 2.4] : [1.3, BELOW, 2.4]}
        size={[0.6, 0.5, 0.6]}
        color={palette.orange}
        highlighted={highlight.has('balance')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
