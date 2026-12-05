import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './your-first-failing-test.meta';

/**
 * Test-Driven Development · Your First Failing Test — a loyalty card with eight
 * empty stamp slots and a coffee cup beside it. The card is only an idea at
 * first, vanishes when its file is missing (an error), turns solid with a red
 * cross over the empty first slot (the right failure), then gets its first
 * stamp. A test board beside it shows one light per test.
 */

const CARD: Vec3 = [-0.4, 1.6, 0];
const SLOT_X = [-1.95, -0.95, 0.05, 1.05] as const;
const SLOT_Y = [2.2, 1.0] as const;
const FIRST_SLOT: Vec3 = [SLOT_X[0], SLOT_Y[0], 0.12];
const BOARD: Vec3 = [3.2, 1.4, 0];

const RED = '#e5484d';
const GREEN = '#2fb36a';

type Light = 'off' | 'pass' | 'fail' | 'error';
const LIGHT_COLOUR: Record<Light, string> = {
  off: palette.slate,
  pass: GREEN,
  fail: RED,
  error: palette.orange,
};

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const missing = stepId === 'an-error-is-not-a-failure';
  const exists = stepId === 'fail-for-the-right-reason' || stepId === 'the-smallest-code-that-passes';
  const stamped = stepId === 'the-smallest-code-that-passes';
  const crossed = stepId === 'fail-for-the-right-reason';

  const cardOpacity = exists ? 1 : missing ? 0.12 : 0.4;
  const moneyLight: Light = missing ? 'off' : 'pass';
  const cardLight: Light = missing ? 'error' : crossed ? 'fail' : stamped ? 'pass' : 'off';
  const showCardLight = missing || exists;

  return (
    <>
      <Lights />
      <Floor />

      {/* The loyalty card, standing up, with eight stamp slots on its front */}
      <Block
        position={CARD}
        size={[4.6, 2.9, 0.16]}
        color={palette.violet}
        highlighted={highlight.has('card')}
        reducedMotion={reducedMotion}
        opacity={cardOpacity}
      />
      {SLOT_Y.flatMap((y) =>
        SLOT_X.map((x) => (
          <Block
            key={`slot-${x}-${y}`}
            position={[x, y, 0.1]}
            size={[0.75, 0.75, 0.05]}
            color={palette.floor}
            reducedMotion={reducedMotion}
            opacity={missing ? 0.12 : 0.9}
          />
        )),
      )}

      {/* The first stamp, pressed into the first slot once the test passes */}
      {stamped ? (
        <Block
          position={FIRST_SLOT}
          size={[0.6, 0.6, 0.12]}
          color={palette.orange}
          highlighted={highlight.has('stamp')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The red cross over the empty first slot */}
      {crossed ? (
        <group position={[FIRST_SLOT[0], FIRST_SLOT[1], 0.3]} rotation={[0, 0, Math.PI / 4]}>
          <Block
            position={[0, 0, 0]}
            size={[1, 0.16, 0.1]}
            color={RED}
            highlighted={highlight.has('cross')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0, 0, 0]}
            size={[0.16, 1, 0.1]}
            color={RED}
            highlighted={highlight.has('cross')}
            reducedMotion={reducedMotion}
          />
        </group>
      ) : null}

      {/* The coffee cup, the drink the customer buys */}
      <Block
        position={[-3.4, 0.4, 0.8]}
        size={[0.6, 0.8, 0.6]}
        color={palette.yellow}
        highlighted={highlight.has('cup')}
        reducedMotion={reducedMotion}
      />

      {/* The test board: one light per test */}
      <Block
        position={BOARD}
        size={[1.2, 2.8, 0.2]}
        color={palette.slate}
        highlighted={highlight.has('board')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[BOARD[0], 2.2, 0.15]}
        size={[0.6, 0.6, 0.1]}
        color={LIGHT_COLOUR[moneyLight]}
        highlighted={highlight.has('money-light')}
        reducedMotion={reducedMotion}
      />
      {showCardLight ? (
        <Block
          position={[BOARD[0], 1.3, 0.15]}
          size={[0.6, 0.6, 0.1]}
          color={LIGHT_COLOUR[cardLight]}
          highlighted={highlight.has('card-light')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
