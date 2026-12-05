import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './handling-errors-cleanly.meta';

/**
 * Clean Code · Handling Errors Cleanly — an order (latte, scone and a pink mocha that isn't on the menu) rides a belt
 * to the till. A big grey bin under the belt (a bare except) swallows the mocha; then it shrinks to a narrow slot that
 * only fits what it expects, and goes. A gate at the start of the belt stops the mocha early and raises a pink flag,
 * which gains a violet name badge and lights the till's screen. A card drawer beside the belt comes back with an
 * empty tray (None), and a teal light shows the tests pass.
 */

const ORDER = [
  'errors-are-messages',
  'errors-that-vanish',
  'catch-what-you-expect',
  'dont-swallow-errors',
  'fail-early',
  'custom-exceptions',
  'none-or-raise',
  'test-the-errors',
] as const;

type StepId = (typeof ORDER)[number];

function reached(stepId: string | null, step: StepId): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as StepId) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -3;
const BELT_TOP = 1;
const ON_BELT = BELT_TOP + 0.25;
const GATE_X = -3.3;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const swallowed = stepId === 'errors-that-vanish';
  const narrowBin = stepId === 'catch-what-you-expect';
  const stoppedEarly = reached(stepId, 'fail-early');
  const named = reached(stepId, 'custom-exceptions');
  const drawerOpen = reached(stepId, 'none-or-raise');
  const tested = reached(stepId, 'test-the-errors');
  const flagUp = stepId !== null && !swallowed && !narrowBin;

  const mochaX = stoppedEarly ? GATE_X - 0.7 : 0.5;
  const mochaY = swallowed ? 0.35 : ON_BELT;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The belt, on two legs */}
      <Block
        position={[-0.75, BELT_TOP - 0.1, 0]}
        size={[7.5, 0.2, 1.2]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      {[-4, 2.5].map((x) => (
        <Block
          key={`leg-${x}`}
          position={[x, 0.4, 0]}
          size={[0.2, 0.8, 0.8]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The order: a latte and a scone, which are on the menu */}
      <Block
        position={[-1.5, ON_BELT, 0]}
        size={[0.5, 0.5, 0.5]}
        color={palette.yellow}
        reducedMotion={reducedMotion}
      />
      <Block position={[1.6, ON_BELT, 0]} size={[0.5, 0.5, 0.5]} color={palette.orange} reducedMotion={reducedMotion} />

      {/* The mocha, which isn't */}
      <Block
        position={[mochaX, mochaY, 0]}
        size={[0.5, 0.5, 0.5]}
        color={palette.pink}
        highlighted={highlight.has('mocha')}
        reducedMotion={reducedMotion}
      />

      {/* The exception: a flag on a pole above the mocha, with a name badge once it has a type of its own */}
      <Block
        position={[mochaX, flagUp ? ON_BELT + 0.85 : HIDDEN_Y, 0]}
        size={[0.06, 1.2, 0.06]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[mochaX + 0.35, flagUp ? ON_BELT + 1.25 : HIDDEN_Y, 0]}
        size={[0.65, 0.4, 0.05]}
        color={palette.pink}
        highlighted={highlight.has('flag')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[mochaX + 0.35, named ? ON_BELT + 1.25 : HIDDEN_Y, 0.06]}
        size={[0.3, 0.2, 0.05]}
        color={palette.violet}
        highlighted={highlight.has('badge')}
        reducedMotion={reducedMotion}
      />

      {/* The bare except: a big bin under the belt, then a narrow slot, then gone */}
      <Block
        position={[0.5, swallowed || narrowBin ? 0.35 : HIDDEN_Y, 0]}
        size={narrowBin ? [0.3, 0.7, 0.3] : [1.4, 0.7, 1.4]}
        color={palette.slate}
        opacity={0.6}
        highlighted={highlight.has('bin')}
        reducedMotion={reducedMotion}
      />

      {/* The gate at the start of the belt, where each item is checked */}
      {[-0.55, 0.55].map((z) => (
        <Block
          key={`gate-post-${z}`}
          position={[GATE_X, stoppedEarly ? BELT_TOP + 0.5 : HIDDEN_Y, z]}
          size={[0.15, 1, 0.15]}
          color={palette.violet}
          highlighted={highlight.has('gate')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[GATE_X, stoppedEarly ? BELT_TOP + 1.05 : HIDDEN_Y, 0]}
        size={[0.15, 0.15, 1.25]}
        color={palette.violet}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />

      {/* The till, and its screen, which shows the message once the error has a name */}
      <Block position={[4.2, 0.7, 0]} size={[1.2, 1.4, 1.2]} color={palette.violet} reducedMotion={reducedMotion} />
      <Block
        position={[4.2, 1.75, -0.3]}
        size={[1, 0.6, 0.1]}
        color={named ? palette.teal : palette.slate}
        highlighted={highlight.has('screen')}
        reducedMotion={reducedMotion}
      />

      {/* The card drawer: it comes back with an empty tray, None */}
      <Block position={[2.5, 0.3, 2.2]} size={[1, 0.6, 0.8]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[2.5, drawerOpen ? 0.3 : HIDDEN_Y, 2.9]}
        size={[0.9, 0.1, 0.7]}
        color={palette.floor}
        highlighted={highlight.has('drawer')}
        reducedMotion={reducedMotion}
      />

      {/* The tests: a teal light on a post */}
      <Block
        position={[-1.6, tested ? 0.6 : HIDDEN_Y, 2.4]}
        size={[0.3, 1.2, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.6, tested ? 1.45 : HIDDEN_Y, 2.4]}
        size={[0.55, 0.45, 0.55]}
        color={palette.teal}
        highlighted={highlight.has('tests')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
