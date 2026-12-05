import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './liskov-substitution.meta';

/**
 * SOLID Principles · Liskov Substitution — a till with one payment slot and a
 * promise sign above it. A card and cash slot in and work; the gift card slots
 * in and an alarm shows the till jammed. Once fixed, every payment method gets
 * a tick for passing the same contract tests.
 */

const SLOT: Vec3 = [0, 1.48, 0.45];
const CARD_SIZE: Vec3 = [0.7, 0.12, 0.45];
const WAITING: Record<'card' | 'cash' | 'gift', Vec3> = {
  card: [-3.4, 0.1, 0.6],
  cash: [-2.6, 0.1, 0.6],
  gift: [-1.8, 0.1, 0.6],
};

type Method = keyof typeof WAITING;

/** Which payment method is in the slot at each Step. */
const IN_SLOT: Record<string, Method> = {
  'swap-them-in': 'card',
  'the-till-jams': 'gift',
  'keep-the-promise': 'gift',
};

const COLOURS: Record<Method, string> = { card: palette.violet, cash: palette.teal, gift: palette.orange };

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const inSlot = stepId !== null ? IN_SLOT[stepId] : undefined;
  const jammed = stepId === 'the-till-jams';
  const drawerOpen = stepId === 'swap-them-in' || stepId === 'keep-the-promise';
  const ticks = stepId === 'keep-the-promise';

  return (
    <>
      <Lights />
      <Floor />

      {/* The till: body, screen, the promise sign and the cash drawer */}
      <Block
        position={[0, 0.85, 0]}
        size={[2.4, 1.2, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, 1.95, -0.4]}
        size={[1.4, 0.8, 0.12]}
        color={palette.violet}
        highlighted={false}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, 2.7, -0.4]}
        size={[1.8, 0.4, 0.12]}
        color={palette.yellow}
        highlighted={highlight.has('promise')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, 0.15, drawerOpen ? 1.1 : 0.1]}
        size={[2, 0.3, 1.6]}
        color={palette.teal}
        highlighted={highlight.has('drawer')}
        reducedMotion={reducedMotion}
      />

      {/* The payment methods: in the slot, or waiting beside the till */}
      {(Object.keys(WAITING) as Method[]).map((method) => (
        <Block
          key={method}
          position={inSlot === method ? SLOT : WAITING[method]}
          size={CARD_SIZE}
          color={COLOURS[method]}
          highlighted={highlight.has(method)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The alarm: the gift card raised an error and jammed the till */}
      {jammed ? (
        <Block
          position={[0, 3.5, 0]}
          size={[0.6, 0.6, 0.6]}
          color={palette.pink}
          highlighted={highlight.has('alarm')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Contract tests: a tick above every payment method */}
      {ticks
        ? (['card', 'cash', 'gift'] as const).map((method) => {
            const at = inSlot === method ? SLOT : WAITING[method];
            return (
              <Block
                key={`tick-${method}`}
                position={[at[0], at[1] + (inSlot === method ? 2.1 : 0.7), at[2]]}
                size={[0.3, 0.3, 0.3]}
                color={palette.yellow}
                highlighted={highlight.has('ticks')}
                reducedMotion={reducedMotion}
              />
            );
          })
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
