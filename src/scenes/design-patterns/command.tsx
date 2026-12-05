import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './command.meta';

/**
 * Design Patterns · Command — a till, a spike for order slips and an order tray. Each button
 * press becomes a slip (a command) pushed onto the spike (the history). Undo lifts the top
 * slip off and reverses it; laid out in a row, the slips are a log that can be replayed on
 * a fresh order. Without undo, a plain line runs straight from the till to the tray.
 */

type SlipId = 'latte' | 'tea' | 'discount' | 'extra-1' | 'extra-2' | 'extra-3';
type SlipSpot = 'flying' | 'lifted' | { stacked: number } | { row: number };

interface Contents {
  latte: boolean;
  tea: boolean;
  discount: boolean;
}

interface Look {
  slips: Partial<Record<SlipId, SlipSpot>>;
  order: Contents;
  replay: boolean;
  call: boolean;
}

const EMPTY: Contents = { latte: false, tea: false, discount: false };
const FULL: Contents = { latte: true, tea: true, discount: true };

const LOOKS: Readonly<Record<string, Look>> = {
  'the-till-forgets': { slips: {}, order: FULL, replay: false, call: false },
  'requests-as-objects': { slips: { latte: 'flying' }, order: EMPTY, replay: false, call: false },
  'the-till-keeps-a-history': {
    slips: { latte: { stacked: 0 }, tea: { stacked: 1 }, discount: 'lifted' },
    order: { latte: true, tea: true, discount: false },
    replay: false,
    call: false,
  },
  'a-log-you-could-replay': {
    slips: { latte: { row: 0 }, tea: { row: 1 }, discount: { row: 2 } },
    order: FULL,
    replay: true,
    call: false,
  },
  'when-not-to-use-command': {
    slips: {},
    order: { latte: false, tea: true, discount: false },
    replay: false,
    call: true,
  },
  'where-you-meet-command': {
    slips: {
      latte: { stacked: 0 },
      tea: { stacked: 1 },
      discount: { stacked: 2 },
      'extra-1': { stacked: 3 },
      'extra-2': { stacked: 4 },
      'extra-3': { stacked: 5 },
    },
    order: FULL,
    replay: false,
    call: false,
  },
};
const RESTING: Look = { slips: {}, order: EMPTY, replay: false, call: false };

const TILL_X = -3.5;
const SPIKE_X = 0;
const ORDER_X = 3.2;
const REPLAY_Z = 2.4;

const SLIP_SIZE: Vec3 = [0.9, 0.06, 0.7];
const SLIP_COLOR: Readonly<Record<SlipId, string>> = {
  latte: palette.yellow,
  tea: palette.yellow,
  discount: palette.pink,
  'extra-1': palette.yellow,
  'extra-2': palette.yellow,
  'extra-3': palette.yellow,
};
const SLIP_IDS: readonly SlipId[] = ['latte', 'tea', 'discount', 'extra-1', 'extra-2', 'extra-3'];

function slipPosition(spot: SlipSpot): Vec3 {
  if (spot === 'flying') return [TILL_X + 1.6, 1.8, 0.2];
  if (spot === 'lifted') return [SPIKE_X + 1, 2.1, 0.5];
  if ('stacked' in spot) return [SPIKE_X, 0.16 + spot.stacked * 0.1, 0];
  return [SPIKE_X - 1.2 + spot.row * 1.2, 0.04, 2];
}

/** The order tray and what is on it: a latte, a tea and a pink discount tag. */
function Tray({
  z,
  contents,
  highlighted,
  reducedMotion,
}: {
  z: number;
  contents: Contents;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  return (
    <>
      <Block
        position={[ORDER_X, 0.05, z]}
        size={[2.2, 0.1, 1.4]}
        color={palette.teal}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      {contents.latte ? (
        <Block
          position={[ORDER_X - 0.55, 0.4, z]}
          size={[0.45, 0.6, 0.45]}
          color={palette.orange}
          highlighted={highlighted}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {contents.tea ? (
        <Block
          position={[ORDER_X + 0.15, 0.35, z]}
          size={[0.45, 0.5, 0.45]}
          color={palette.orange}
          highlighted={highlighted}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {contents.discount ? (
        <Block
          position={[ORDER_X + 0.75, 0.14, z + 0.35]}
          size={[0.4, 0.08, 0.3]}
          color={palette.pink}
          highlighted={highlighted}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const look = (stepId !== null ? LOOKS[stepId] : undefined) ?? RESTING;
  const tillLit = highlight.has('till');
  const spikeLit = highlight.has('spike');

  return (
    <>
      <Lights />
      <Floor />

      {/* The till: a body, a screen and three buttons */}
      <Block
        position={[TILL_X, 0.5, 0]}
        size={[1.6, 1, 1.2]}
        color={palette.slate}
        highlighted={tillLit}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[TILL_X, 1.4, -0.3]}
        size={[1.2, 0.8, 0.1]}
        color={palette.violet}
        highlighted={tillLit}
        reducedMotion={reducedMotion}
      />
      {[palette.orange, palette.orange, palette.pink].map((color, i) => (
        <Block
          key={`button-${i}`}
          position={[TILL_X - 0.45 + i * 0.45, 1.04, 0.3]}
          size={[0.3, 0.08, 0.3]}
          color={color}
          highlighted={tillLit}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The spike: the till's history of commands */}
      <Block
        position={[SPIKE_X, 0.05, 0]}
        size={[1.2, 0.1, 1.2]}
        color={palette.slate}
        highlighted={spikeLit}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SPIKE_X, 0.95, 0]}
        size={[0.08, 1.7, 0.08]}
        color={palette.slate}
        highlighted={spikeLit}
        reducedMotion={reducedMotion}
      />

      {/* The order slips: one command for each button press */}
      {SLIP_IDS.map((id) => {
        const spot = look.slips[id];
        return spot === undefined ? null : (
          <Block
            key={`slip-${id}`}
            position={slipPosition(spot)}
            size={SLIP_SIZE}
            color={SLIP_COLOR[id]}
            highlighted={highlight.has('slips') || (spikeLit && typeof spot === 'object')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* A plain call: straight from the till to the order, with no slip */}
      {look.call ? (
        <Block
          position={[(TILL_X + ORDER_X) / 2, 0.7, 0.9]}
          size={[ORDER_X - TILL_X - 1.4, 0.08, 0.08]}
          color={palette.violet}
          highlighted={highlight.has('call')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The order, and a second one rebuilt by replaying the slips */}
      <Tray z={0} contents={look.order} highlighted={highlight.has('order')} reducedMotion={reducedMotion} />
      {look.replay ? (
        <Tray z={REPLAY_Z} contents={FULL} highlighted={highlight.has('replay')} reducedMotion={reducedMotion} />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
