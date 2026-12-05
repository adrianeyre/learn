import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './domain-events.meta';

/**
 * Domain-Driven Design · Domain Events — stepping stones from the Ordering island to Loyalty and Supplies
 * (direct calls) sink away; a bell on Ordering rings, and its notes travel to whichever islands are listening:
 * Loyalty and Supplies first, then a new Kitchen island, with no change to Ordering.
 */

const ORDERING: Vec3 = [-3.2, 0, 0];
const LOYALTY: Vec3 = [3, 0, -2];
const SUPPLIES: Vec3 = [3, 0, 2];
const KITCHEN: Vec3 = [-0.2, 0, -3.8];
const BELL: Vec3 = [ORDERING[0] + 0.5, 1.75, ORDERING[2] - 0.4];

const STONES_UP = new Set(['one-order-three-jobs']);
const BELL_SHOWN = new Set([
  'what-a-domain-event-is',
  'record-then-publish',
  'loyalty-and-supplies-react',
  'a-new-reaction',
]);
const REACTED = new Set(['loyalty-and-supplies-react', 'a-new-reaction']);

/** Points a fraction of the way from one island to another, for the stepping stones. */
function between(from: Vec3, to: Vec3, t: number, y: number): Vec3 {
  return [from[0] + (to[0] - from[0]) * t, y, from[2] + (to[2] - from[2]) * t];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const stonesUp = stepId === null || STONES_UP.has(stepId);
  const bellShown = stepId !== null && BELL_SHOWN.has(stepId);
  const ringing = stepId === 'record-then-publish';
  const reacted = stepId !== null && REACTED.has(stepId);
  const kitchenUp = stepId === 'a-new-reaction';

  // Each note starts hidden inside the bell, rises when it rings, then lands on the island that hears it.
  const hidden: Vec3 = [BELL[0], bellShown ? BELL[1] : -1, BELL[2]];
  const rising = (dx: number, dz: number): Vec3 => [BELL[0] + dx, BELL[1] + 0.9, BELL[2] + dz];
  const landed = (island: Vec3): Vec3 => [island[0], 1.5, island[2]];
  const noteFor = (island: Vec3, dx: number, dz: number, arrives: boolean): Vec3 =>
    arrives ? landed(island) : ringing ? rising(dx, dz) : hidden;

  const island = (id: string, at: Vec3, color: string, y = 0.2) => (
    <Block
      position={[at[0], y, at[2]]}
      size={[2.6, 0.4, 2.2]}
      color={color}
      highlighted={highlight.has(id)}
      reducedMotion={reducedMotion}
    />
  );

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The three islands, and the Kitchen island that rises later */}
      {island('ordering', ORDERING, palette.violet)}
      {island('loyalty', LOYALTY, palette.pink)}
      {island('supplies', SUPPLIES, palette.orange)}
      {island('kitchen', KITCHEN, palette.teal, kitchenUp ? 0.2 : -1)}

      {/* Stepping stones: Ordering's code walking over to tell each island what to do */}
      {[LOYALTY, SUPPLIES].flatMap((to) =>
        [0.3, 0.5, 0.7].map((t) => (
          <Block
            key={`stone-${to[2]}-${t}`}
            position={between(ORDERING, to, t, stonesUp ? 0.12 : -0.6)}
            size={[0.5, 0.24, 0.5]}
            color={palette.slate}
            highlighted={highlight.has('stones')}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* The Order: a cup on the Ordering island */}
      <Block
        position={[ORDERING[0] - 0.6, 0.75, ORDERING[2] + 0.3]}
        size={[0.45, 0.7, 0.45]}
        color="#fff7ea"
        highlighted={highlight.has('order')}
        reducedMotion={reducedMotion}
      />

      {/* The bell on a post: OrderPlaced */}
      <Block
        position={[BELL[0], bellShown ? 0.95 : -0.8, BELL[2]]}
        size={[0.14, 1.1, 0.14]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[BELL[0], bellShown ? BELL[1] : -1, BELL[2]]}
        size={[0.6, 0.5, 0.6]}
        color={palette.yellow}
        highlighted={highlight.has('bell')}
        reducedMotion={reducedMotion}
      />

      {/* The bell's sound: one note for each listening island */}
      <Block
        position={noteFor(LOYALTY, 0.6, -0.5, reacted)}
        size={[0.26, 0.26, 0.26]}
        color={palette.yellow}
        highlighted={highlight.has('sound')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={noteFor(SUPPLIES, 0.6, 0.5, reacted)}
        size={[0.26, 0.26, 0.26]}
        color={palette.yellow}
        highlighted={highlight.has('sound')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={noteFor(KITCHEN, 0, -0.7, kitchenUp)}
        size={[0.26, 0.26, 0.26]}
        color={palette.yellow}
        highlighted={highlight.has('sound')}
        reducedMotion={reducedMotion}
      />

      {/* Loyalty's reaction: a Stamp card rises */}
      <Block
        position={[LOYALTY[0] - 0.5, reacted ? 0.75 : 0.3, LOYALTY[2] + 0.2]}
        size={[0.9, 0.6, 0.08]}
        color="#fff7ea"
        highlighted={highlight.has('loyalty')}
        reducedMotion={reducedMotion}
      />
      {/* Supplies' reaction: a new crate */}
      <Block
        position={[SUPPLIES[0] - 0.5, reacted ? 0.7 : -0.6, SUPPLIES[2] - 0.2]}
        size={[0.7, 0.6, 0.7]}
        color="#b07a45"
        highlighted={highlight.has('supplies')}
        reducedMotion={reducedMotion}
      />
      {/* The Kitchen's reaction: a screen showing the Order */}
      <Block
        position={[KITCHEN[0] + 0.6, kitchenUp ? 0.85 : -1, KITCHEN[2]]}
        size={[0.9, 0.7, 0.1]}
        color="#2a2140"
        highlighted={highlight.has('kitchen')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
