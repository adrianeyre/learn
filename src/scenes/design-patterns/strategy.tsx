import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './strategy.meta';

/**
 * Design Patterns · Strategy — a till (standing for Order, the context) with one slot on top,
 * and a rack of discount cartridges beside it, all the same shape. First an if/elif chain is
 * jammed into the till; then the slot appears, happy hour drops in, loyalty swaps in for it,
 * and a new student cartridge joins the rack without anything else moving.
 */

type CartridgeId = 'no-discount' | 'happy-hour' | 'loyalty' | 'staff' | 'student';

const CARTRIDGES: readonly { id: CartridgeId; color: string }[] = [
  { id: 'no-discount', color: palette.floor },
  { id: 'happy-hour', color: palette.orange },
  { id: 'loyalty', color: palette.pink },
  { id: 'staff', color: palette.violet },
  { id: 'student', color: palette.yellow },
];

const TILL_X = -1;
const TILL_TOP = 1.6;
const SLOT_AT: Vec3 = [TILL_X, TILL_TOP + 0.35, 0];
const CARTRIDGE_SIZE: Vec3 = [0.4, 0.7, 0.9];
const RACK_X = 2.4;
const RACK_TOP = 0.2;

/** Where each cartridge waits on the rack. */
function rackSpot(i: number): Vec3 {
  return [RACK_X - 1 + i * 0.5, RACK_TOP + CARTRIDGE_SIZE[1] / 2, 0];
}

/** Which cartridge sits in the till's slot in each Step. */
const IN_SLOT: Readonly<Record<string, CartridgeId>> = {
  'discounts-as-objects': 'happy-hour',
  'swap-at-run-time': 'loyalty',
  'a-new-discount': 'loyalty',
  'when-to-use-strategy': 'loyalty',
};

/** The if/elif chain: a wobbly stack of blocks jammed into the top of the till. */
const CHAIN: readonly { position: Vec3; color: string }[] = [
  { position: [TILL_X - 0.05, TILL_TOP + 0.15, 0], color: palette.floor },
  { position: [TILL_X + 0.08, TILL_TOP + 0.45, 0.05], color: palette.orange },
  { position: [TILL_X - 0.1, TILL_TOP + 0.75, -0.05], color: palette.pink },
  { position: [TILL_X + 0.06, TILL_TOP + 1.05, 0], color: palette.violet },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const chain = stepId === 'the-discount-chain';
  const strategies = stepId !== null && !chain;
  const inSlot = stepId !== null ? IN_SLOT[stepId] : undefined;
  const studentHere = stepId === 'a-new-discount' || stepId === 'when-to-use-strategy';
  const tillLit = highlight.has('till');

  return (
    <>
      <Lights />
      <Floor />

      {/* The till, standing for Order: a body and a screen */}
      <Block
        position={[TILL_X, TILL_TOP / 2, 0]}
        size={[2, TILL_TOP, 1.4]}
        color={palette.slate}
        highlighted={tillLit}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[TILL_X, TILL_TOP * 0.62, 0.72]}
        size={[1.3, 0.6, 0.06]}
        color={palette.teal}
        highlighted={tillLit}
        reducedMotion={reducedMotion}
      />

      {/* The if/elif chain, jammed into the till */}
      {chain
        ? CHAIN.map((block, i) => (
            <Block
              key={`chain-${i}`}
              position={block.position}
              size={[0.55, 0.28, 0.8]}
              color={block.color}
              highlighted={highlight.has('chain')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* The slot: two walls on top of the till that any cartridge fits between */}
      {strategies
        ? [-1, 1].map((side) => (
            <Block
              key={`slot-${side}`}
              position={[TILL_X + side * 0.32, TILL_TOP + 0.2, 0]}
              size={[0.2, 0.4, 1.1]}
              color={palette.slate}
              highlighted={highlight.has('slot')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* The rack the cartridges wait on */}
      {strategies ? (
        <Block
          position={[RACK_X, RACK_TOP / 2, 0]}
          size={[2.8, RACK_TOP, 1.2]}
          color={palette.slate}
          highlighted={highlight.has('cartridges')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The discount strategies: different colours, all the same shape */}
      {strategies
        ? CARTRIDGES.map((cartridge, i) => {
            if (cartridge.id === 'student' && !studentHere) return null;
            return (
              <Block
                key={cartridge.id}
                position={inSlot === cartridge.id ? SLOT_AT : rackSpot(i)}
                size={CARTRIDGE_SIZE}
                color={cartridge.color}
                highlighted={highlight.has('cartridges') || highlight.has(cartridge.id)}
                reducedMotion={reducedMotion}
              />
            );
          })
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
