import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './secure-by-default.meta';

/**
 * Secure Coding · Secure by Default — layers of defence. Three square walls rise round the café's API: validation,
 * access control and safe errors. The access control wall has a gap at the receipt door and a request walks through;
 * the gap closes and the request is pushed out. Safe-header flags pop up on the outer wall, a crash is caught by the
 * inner wall with only a small reference card going out, a security log fills up beside the walls, and a reviewer
 * stands at the front with a checklist.
 */

const ORDER = [
  'make-the-safe-way-the-easy-way',
  'the-forgotten-login',
  'login-by-default',
  'safe-headers',
  'safe-errors',
  'security-logging',
  'a-review-habit',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const WALL_HEIGHT = 0.6;
const THICK = 0.16;
const GAP = 0.9; // the width of the receipt door in the access control wall

/** The four sides of a square wall of half-width `half`. With `gap`, the front (+z) side has a door in the middle. */
function ring(half: number, gap = 0): { key: string; position: Vec3; size: Vec3 }[] {
  const y = WALL_HEIGHT / 2;
  const sides = [
    { key: 'back', position: [0, y, -half] as Vec3, size: [half * 2 + THICK, WALL_HEIGHT, THICK] as Vec3 },
    { key: 'left', position: [-half, y, 0] as Vec3, size: [THICK, WALL_HEIGHT, half * 2] as Vec3 },
    { key: 'right', position: [half, y, 0] as Vec3, size: [THICK, WALL_HEIGHT, half * 2] as Vec3 },
  ];
  if (gap === 0) {
    return [...sides, { key: 'front', position: [0, y, half], size: [half * 2 + THICK, WALL_HEIGHT, THICK] }];
  }
  const piece = half + THICK / 2 - gap / 2;
  return [
    ...sides,
    { key: 'front-left', position: [-(gap / 2 + piece / 2), y, half], size: [piece, WALL_HEIGHT, THICK] },
    { key: 'front-right', position: [gap / 2 + piece / 2, y, half], size: [piece, WALL_HEIGHT, THICK] },
  ];
}

const LAYERS = [
  { id: 'validation', half: 3.2, color: palette.orange, gap: 0 },
  { id: 'access', half: 2.3, color: palette.teal, gap: GAP },
  { id: 'safe-errors', half: 1.5, color: palette.yellow, gap: 0 },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const walled = reached(stepId, 'make-the-safe-way-the-easy-way');
  const intruding = stepId === 'the-forgotten-login';
  const closed = reached(stepId, 'login-by-default');
  const headers = reached(stepId, 'safe-headers');
  const crashing = stepId === 'safe-errors';
  const logging = reached(stepId, 'security-logging');
  const reviewing = stepId === 'a-review-habit';

  // The pink request: through the gap to the API, then pushed back outside the access control wall.
  const intruder: Vec3 = intruding ? [0, 0.3, 1.2] : stepId === 'login-by-default' ? [0, 0.3, 2.8] : [0, HIDDEN_Y, 5];

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The café's API */}
      <Block
        position={[0, 0.5, 0]}
        size={[1.6, 1, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('api')}
        reducedMotion={reducedMotion}
      />

      {/* Three layers of wall: validation, access control (with a door in it until it's closed) and safe errors */}
      {LAYERS.flatMap((layer) =>
        ring(layer.half, layer.gap).map((side) => (
          <Block
            key={`${layer.id}-${side.key}`}
            position={walled ? side.position : [side.position[0], HIDDEN_Y, side.position[2]]}
            size={side.size}
            color={layer.color}
            highlighted={highlight.has(layer.id)}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* The door in the access control wall: an opening, until the default closes it */}
      <Block
        position={walled && !closed ? [0, 0.06, 2.3] : [0, HIDDEN_Y, 2.3]}
        size={[GAP, 0.04, THICK + 0.1]}
        color={palette.pink}
        highlighted={highlight.has('gap')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={closed ? [0, WALL_HEIGHT / 2, 2.3] : [0, HIDDEN_Y, 2.3]}
        size={[GAP, WALL_HEIGHT, THICK]}
        color={palette.teal}
        highlighted={highlight.has('filler') || highlight.has('access')}
        reducedMotion={reducedMotion}
      />

      {/* The request that tried the receipt door */}
      <Block
        position={intruder}
        size={[0.4, 0.6, 0.4]}
        color={palette.pink}
        highlighted={highlight.has('intruder')}
        reducedMotion={reducedMotion}
      />

      {/* Safe-header flags along the top of the outer wall */}
      {[-2.4, -1.2, 0, 1.2, 2.4].map((x) => (
        <Block
          key={`flag-${x}`}
          position={headers ? [x, WALL_HEIGHT + 0.25, 3.2] : [x, HIDDEN_Y, 3.2]}
          size={[0.35, 0.3, 0.06]}
          color={palette.orange}
          highlighted={highlight.has('headers')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A crash on the API, its stack trace stopped by the safe errors wall, and the small card that goes out */}
      <Block
        position={crashing ? [0, 1.2, 0] : [0, HIDDEN_Y, 0]}
        size={[0.35, 0.35, 0.35]}
        color={palette.pink}
        highlighted={highlight.has('crash')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={crashing ? [0.6, 0.35, 0.6 + 0.45] : [0, HIDDEN_Y, 0]}
        size={[0.12, 0.12, 0.8]}
        color={palette.pink}
        highlighted={highlight.has('crash')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={crashing ? [-0.6, 0.3, 4] : [-0.6, HIDDEN_Y, 4]}
        size={[0.5, 0.32, 0.06]}
        color={palette.teal}
        highlighted={highlight.has('reference')}
        reducedMotion={reducedMotion}
      />

      {/* The security log beside the walls: a page for each event */}
      <Block
        position={[4.4, 0.08, -2.4]}
        size={[1, 0.16, 1.3]}
        color={palette.slate}
        highlighted={highlight.has('log')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((n) => (
        <Block
          key={`page-${n}`}
          position={logging ? [4.4, 0.2 + n * 0.08, -2.4] : [4.4, HIDDEN_Y, -2.4]}
          size={[0.9, 0.05, 1.2]}
          color={palette.floor}
          highlighted={highlight.has('log')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The reviewer with a checklist, at the front of the outer wall */}
      <Block
        position={reviewing ? [1.8, 0.35, 4.2] : [1.8, HIDDEN_Y, 4.2]}
        size={[0.45, 0.7, 0.35]}
        color={palette.yellow}
        highlighted={highlight.has('reviewer')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={reviewing ? [1.8, 0.9, 4.2] : [1.8, HIDDEN_Y, 4.2]}
        size={[0.32, 0.32, 0.32]}
        color={palette.yellow}
        highlighted={highlight.has('reviewer')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={reviewing ? [1.45, 0.5, 4.4] : [1.45, HIDDEN_Y, 4.4]}
        size={[0.3, 0.4, 0.05]}
        color={palette.floor}
        highlighted={highlight.has('reviewer')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
