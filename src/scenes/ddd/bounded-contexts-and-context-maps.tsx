import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './bounded-contexts-and-context-maps.meta';

/**
 * Domain-Driven Design · Bounded Contexts & Context Maps — the café's till starts as one lump of land.
 * It splits into three islands (Ordering, Loyalty and Supplies), each keeping its own model of a latte.
 * Front doors rise on each island, then bridges of steps run downhill from upstream Ordering to the
 * downstream islands. Finally a pink shortcut plank skips the front door and the test light turns red.
 */

type Island = { apart: Vec3; together: Vec3; size: Vec3; color: string };

const ORDERING: Island = { apart: [0, 0.5, -2], together: [0, 0.5, -0.5], size: [3, 1, 2.4], color: palette.orange };
const LOYALTY: Island = {
  apart: [-3, 0.25, 1.8],
  together: [-1, 0.25, 0.6],
  size: [2.6, 0.5, 2.2],
  color: palette.violet,
};
const SUPPLIES: Island = {
  apart: [3, 0.25, 1.8],
  together: [1, 0.25, 0.6],
  size: [2.6, 0.5, 2.2],
  color: palette.teal,
};

const TOGETHER = new Set(['one-word-two-meanings']);
const DOORS = new Set(['front-doors', 'context-maps', 'test-the-map']);
const BRIDGES = new Set(['context-maps', 'test-the-map']);

/** Where a door sits on an island's edge, and where the bridges start and end. */
const ORDERING_DOOR: Vec3 = [0, 1.35, -0.75];
const LOYALTY_DOOR: Vec3 = [-1.85, 0.85, 1.1];
const SUPPLIES_DOOR: Vec3 = [1.85, 0.85, 1.1];

/** A bridge of small steps, going downhill from `from` to `to`. */
function steps(from: Vec3, to: Vec3, count: number): Vec3[] {
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - 0.3, from[2] + (to[2] - from[2]) * t];
  });
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const together = stepId === null || TOGETHER.has(stepId);
  const doorsUp = stepId !== null && DOORS.has(stepId);
  const bridgesUp = stepId !== null && BRIDGES.has(stepId);
  const leak = stepId === 'test-the-map';

  const base = (island: Island) => (together ? island.together : island.apart);
  const on = (island: Island, dx: number, dy: number, dz: number): Vec3 => {
    const b = base(island);
    return [b[0] + dx, b[1] + island.size[1] / 2 + dy, b[2] + dz];
  };
  // Doors rise out of the island when shown, and sink back inside it otherwise.
  const door = (at: Vec3): Vec3 => (doorsUp ? at : [at[0], at[1] - 0.9, at[2]]);
  const below = (at: Vec3): Vec3 => [at[0], -0.6, at[2]];

  return (
    <>
      <Lights />
      <Floor />

      {/* The sea */}
      <Block position={[0, 0.01, 0]} size={[11, 0.02, 8]} color="#cfe9f7" reducedMotion={reducedMotion} />

      {/* The three islands: bounded contexts */}
      {(
        [
          ['ordering', ORDERING],
          ['loyalty', LOYALTY],
          ['supplies', SUPPLIES],
        ] as const
      ).map(([id, island]) => (
        <Block
          key={id}
          position={base(island)}
          size={island.size}
          color={island.color}
          highlighted={highlight.has(id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Ordering's latte (a cup with coffee on top) and its yellow £3.20 price tag */}
      <Block
        position={on(ORDERING, -0.6, 0.3, 0)}
        size={[0.45, 0.6, 0.45]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />
      <Block
        position={on(ORDERING, -0.6, 0.61, 0)}
        size={[0.4, 0.04, 0.4]}
        color="#8a5a3c"
        reducedMotion={reducedMotion}
      />
      <Block
        position={on(ORDERING, 0.4, 0.05, 0.1)}
        size={[0.6, 0.08, 0.4]}
        color={palette.yellow}
        reducedMotion={reducedMotion}
      />

      {/* Loyalty's stamp card: a white card with three violet stamps */}
      <Block
        position={on(LOYALTY, 0, 0.04, 0.2)}
        size={[1.1, 0.06, 0.7]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />
      {[-0.3, 0, 0.3].map((dx) => (
        <Block
          key={`stamp-${dx}`}
          position={on(LOYALTY, dx, 0.1, 0.2)}
          size={[0.18, 0.04, 0.18]}
          color={palette.violet}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Supplies' recipe for a latte: a milk carton and a bag of coffee */}
      <Block
        position={on(SUPPLIES, -0.4, 0.45, 0.2)}
        size={[0.45, 0.9, 0.45]}
        color="#f4f7fb"
        reducedMotion={reducedMotion}
      />
      <Block
        position={on(SUPPLIES, 0.45, 0.25, 0.2)}
        size={[0.55, 0.5, 0.35]}
        color="#6b4630"
        reducedMotion={reducedMotion}
      />

      {/* Front doors, one on each island, facing the others */}
      {[ORDERING_DOOR, LOYALTY_DOOR, SUPPLIES_DOOR].map((at) => (
        <Block
          key={`door-${at[0]}`}
          position={door(at)}
          size={[0.5, 0.7, 0.12]}
          color={palette.yellow}
          highlighted={highlight.has('doors')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Bridges of steps running downhill from upstream Ordering to each downstream island */}
      {[LOYALTY_DOOR, SUPPLIES_DOOR].flatMap((to) =>
        steps(ORDERING_DOOR, to, 6).map((at, i) => (
          <Block
            key={`bridge-${to[0]}-${i}`}
            position={bridgesUp ? at : below(at)}
            size={[0.42, 0.1, 0.42]}
            color={palette.slate}
            highlighted={highlight.has('bridges')}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* The leaky-loyalty shortcut: a pink plank from Loyalty straight into Ordering's side */}
      {(
        [
          [
            [-2.1, 0.7, -0.3],
            [0.3, 0.1, 2.8],
          ],
          [
            [-1.7, 0.7, -1.6],
            [0.6, 0.1, 0.3],
          ],
        ] as const
      ).map(([at, size]) => (
        <Block
          key={`leak-${at[2]}`}
          position={leak ? [...at] : below([...at])}
          size={[...size]}
          color={palette.pink}
          highlighted={highlight.has('leak')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The boundary test's light on a post */}
      <Block position={[4.6, 0.7, -2]} size={[0.14, 1.4, 0.14]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[4.6, 1.6, -2]}
        size={[0.5, 0.5, 0.5]}
        color={leak ? palette.pink : palette.teal}
        highlighted={highlight.has('light')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
