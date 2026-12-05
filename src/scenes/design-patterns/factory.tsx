import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './factory.meta';

/**
 * Design Patterns · Factory — a kitchen wall with a hatch. First the till and the online
 * orders screen each have their own copy of the if/elif chain, a zigzag stack of blocks.
 * Then the hatch opens: a ticket goes in and the right drink, wrapped in its add-ons,
 * slides out. A new drink class appears on the shelf behind the hatch; two matching sets
 * show an Abstract Factory; and finally a latte is made straight on the till, no hatch.
 */

interface Look {
  chains: boolean;
  hatchOpen: boolean;
  ticketAtHatch: boolean;
  drinkOut: boolean;
  mocha: boolean;
  families: boolean;
  direct: boolean;
}

const RESTING: Look = {
  chains: false,
  hatchOpen: false,
  ticketAtHatch: false,
  drinkOut: false,
  mocha: false,
  families: false,
  direct: false,
};

const LOOKS: Readonly<Record<string, Look>> = {
  'two-copies-of-the-chain': { ...RESTING, chains: true },
  'what-a-factory-is': { ...RESTING, hatchOpen: true },
  'make-drink': { ...RESTING, hatchOpen: true, ticketAtHatch: true, drinkOut: true },
  'a-new-drink-is-one-line': { ...RESTING, hatchOpen: true, drinkOut: true, mocha: true },
  'gang-of-four-factories': { ...RESTING, hatchOpen: true, families: true },
  'when-and-where': { ...RESTING, hatchOpen: true, direct: true },
};

const WALL_Z = -0.5;
const HATCH_BOTTOM = 1;
const HATCH_TOP = 2.1;
const HATCH_HALF_WIDTH = 0.9;
const TILL_X = -3.2;
const ONLINE_X = 3.2;
const COUNTER_Z = 1.5;
const SHELF_Z = -1.5;

/** The drink's centre: waiting inside the kitchen, or out on the ledge in front of the hatch. */
const DRINK_INSIDE: Vec3 = [0, 1.3, -1];
const DRINK_OUT: Vec3 = [0.35, 1.3, 0.25];
const TICKET_ON_TILL: Vec3 = [TILL_X, 1.03, COUNTER_Z];
const TICKET_AT_HATCH: Vec3 = [-0.45, 1.03, 0.25];

/** The classes on the shelf behind the hatch: four drinks, then the new mocha. */
const SHELF_XS = [-0.7, -0.35, 0, 0.35] as const;
const MOCHA_X = 0.7;

/** A zigzag stack of slabs, one per if/elif branch, beside a counter. */
function chainSlabs(x: number): Vec3[] {
  return [0, 1, 2, 3, 4].map((i) => [x + (i % 2 === 0 ? -0.2 : 0.2), 0.15 + i * 0.32, COUNTER_Z - 0.9]);
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const look = (stepId !== null ? LOOKS[stepId] : undefined) ?? RESTING;
  const drinkAt = look.drinkOut ? DRINK_OUT : DRINK_INSIDE;
  const ticketAt = look.ticketAtHatch ? TICKET_AT_HATCH : TICKET_ON_TILL;
  const drinkHighlighted = highlight.has('drink');
  const hatchHighlighted = highlight.has('hatch');
  const sideWidth = 5 - HATCH_HALF_WIDTH;

  return (
    <>
      <Lights />
      <Floor />

      {/* The kitchen wall, built around the hatch */}
      {[-1, 1].map((side) => (
        <Block
          key={`wall-${side}`}
          position={[side * (HATCH_HALF_WIDTH + sideWidth / 2), 1.5, WALL_Z]}
          size={[sideWidth, 3, 0.3]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[0, HATCH_BOTTOM / 2, WALL_Z]}
        size={[HATCH_HALF_WIDTH * 2, HATCH_BOTTOM, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, (HATCH_TOP + 3) / 2, WALL_Z]}
        size={[HATCH_HALF_WIDTH * 2, 3 - HATCH_TOP, 0.3]}
        color={palette.slate}
        highlighted={hatchHighlighted}
        reducedMotion={reducedMotion}
      />
      {/* The hatch's shutter: closed until there is a factory */}
      {look.hatchOpen ? null : (
        <Block
          position={[0, (HATCH_BOTTOM + HATCH_TOP) / 2, WALL_Z]}
          size={[HATCH_HALF_WIDTH * 2, HATCH_TOP - HATCH_BOTTOM, 0.2]}
          color={palette.floor}
          reducedMotion={reducedMotion}
        />
      )}
      {/* The ledge in front of the hatch */}
      <Block
        position={[0, HATCH_BOTTOM - 0.05, 0.1]}
        size={[HATCH_HALF_WIDTH * 2 + 0.4, 0.1, 0.9]}
        color={palette.yellow}
        highlighted={hatchHighlighted}
        reducedMotion={reducedMotion}
      />

      {/* The shelf of drink classes behind the hatch */}
      <Block
        position={[0, 1.1, SHELF_Z]}
        size={[2, 0.1, 0.5]}
        color={palette.slate}
        highlighted={highlight.has('shelf')}
        reducedMotion={reducedMotion}
      />
      {SHELF_XS.map((x) => (
        <Block
          key={`class-${x}`}
          position={[x, 1.3, SHELF_Z]}
          size={[0.25, 0.3, 0.25]}
          color={palette.violet}
          highlighted={highlight.has('shelf')}
          reducedMotion={reducedMotion}
        />
      ))}
      {look.mocha ? (
        <Block
          position={[MOCHA_X, 1.3, SHELF_Z]}
          size={[0.25, 0.3, 0.25]}
          color={palette.pink}
          highlighted={highlight.has('new-class')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The till and the online orders screen */}
      <Block
        position={[TILL_X, 0.5, COUNTER_Z]}
        size={[1.4, 1, 1]}
        color={palette.violet}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ONLINE_X, 0.8, COUNTER_Z]}
        size={[1.2, 1.6, 0.25]}
        color={palette.teal}
        highlighted={highlight.has('online')}
        reducedMotion={reducedMotion}
      />

      {/* Before the factory: each one has its own copy of the chain */}
      {look.chains
        ? (['till-chain', 'online-chain'] as const).flatMap((id) =>
            chainSlabs(id === 'till-chain' ? TILL_X : ONLINE_X).map((position, i) => (
              <Block
                key={`${id}-${i}`}
                position={position}
                size={[0.7, 0.22, 0.5]}
                color={palette.orange}
                highlighted={highlight.has(id)}
                reducedMotion={reducedMotion}
              />
            )),
          )
        : null}

      {/* The ticket: a name and its add-ons, on its way to the hatch */}
      {look.hatchOpen && !look.families && !look.direct ? (
        <Block
          position={ticketAt}
          size={[0.5, 0.05, 0.35]}
          color={palette.yellow}
          highlighted={highlight.has('ticket')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The drink the factory makes: a latte, an oat milk band and an extra shot band */}
      <Block
        position={drinkAt}
        size={[0.4, 0.6, 0.4]}
        color={palette.violet}
        highlighted={drinkHighlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[drinkAt[0], drinkAt[1] - 0.15, drinkAt[2]]}
        size={[0.48, 0.14, 0.48]}
        color={palette.teal}
        highlighted={drinkHighlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[drinkAt[0], drinkAt[1] + 0.08, drinkAt[2]]}
        size={[0.48, 0.14, 0.48]}
        color={palette.orange}
        highlighted={drinkHighlighted}
        reducedMotion={reducedMotion}
      />

      {/* Abstract Factory: two families that belong together */}
      {look.families ? (
        <>
          <Block
            position={[-0.45, 1.25, 0.25]}
            size={[0.3, 0.5, 0.3]}
            color={palette.yellow}
            highlighted={highlight.has('takeaway')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[-0.45, 1.53, 0.25]}
            size={[0.36, 0.06, 0.36]}
            color={palette.slate}
            highlighted={highlight.has('takeaway')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0.45, 1.02, 0.25]}
            size={[0.6, 0.04, 0.6]}
            color={palette.slate}
            highlighted={highlight.has('sit-in')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0.45, 1.22, 0.25]}
            size={[0.35, 0.36, 0.35]}
            color={palette.teal}
            highlighted={highlight.has('sit-in')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* Just call the class: a latte made straight on the till */}
      {look.direct ? (
        <Block
          position={[TILL_X, 1.3, COUNTER_Z]}
          size={[0.4, 0.6, 0.4]}
          color={palette.violet}
          highlighted={highlight.has('direct')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
