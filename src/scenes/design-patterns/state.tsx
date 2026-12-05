import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './state.meta';

/**
 * Design Patterns · State — an order (a cup) moving across stage pads: placed, brewing,
 * ready and collected, with a cancelled pad in front. A till panel behind lights the
 * buttons the current stage allows. At first every pad is grey and pink status checks
 * float above the till; then each stage takes its own colour, as its own class.
 */

type StageId = 'placed' | 'brewing' | 'ready' | 'collected' | 'cancelled';
type ButtonId = 'start brewing' | 'mark ready' | 'collect' | 'cancel';

const STAGES: Readonly<Record<StageId, { position: Vec3; color: string }>> = {
  placed: { position: [-4.5, 0.06, 0], color: palette.violet },
  brewing: { position: [-1.5, 0.06, 0], color: palette.orange },
  ready: { position: [1.5, 0.06, 0], color: palette.teal },
  collected: { position: [4.5, 0.06, 0], color: palette.yellow },
  cancelled: { position: [-3, 0.06, 2.8], color: palette.pink },
};
const STAGE_IDS: readonly StageId[] = ['placed', 'brewing', 'ready', 'collected', 'cancelled'];

/** The buttons each stage lights, as in cafe/order_states.py. */
const BUTTONS: Readonly<Record<StageId, readonly ButtonId[]>> = {
  placed: ['start brewing', 'cancel'],
  brewing: ['mark ready', 'cancel'],
  ready: ['collect'],
  collected: [],
  cancelled: [],
};
const BUTTON_IDS: readonly ButtonId[] = ['start brewing', 'mark ready', 'collect', 'cancel'];

interface Look {
  at: StageId;
  coloured: boolean;
  checks: boolean;
  discount: boolean;
  table: boolean;
  secondOrder: boolean;
}

const LOOKS: Readonly<Record<string, Look>> = {
  'status-strings-everywhere': {
    at: 'placed',
    coloured: false,
    checks: true,
    discount: false,
    table: false,
    secondOrder: false,
  },
  'one-class-per-stage': {
    at: 'placed',
    coloured: true,
    checks: false,
    discount: false,
    table: false,
    secondOrder: false,
  },
  'the-order-hands-it-on': {
    at: 'brewing',
    coloured: true,
    checks: false,
    discount: false,
    table: false,
    secondOrder: false,
  },
  'draw-the-state-machine': {
    at: 'ready',
    coloured: true,
    checks: false,
    discount: false,
    table: false,
    secondOrder: false,
  },
  'state-vs-strategy': {
    at: 'collected',
    coloured: true,
    checks: false,
    discount: true,
    table: false,
    secondOrder: false,
  },
  'when-not-to-use-state': {
    at: 'placed',
    coloured: true,
    checks: false,
    discount: false,
    table: true,
    secondOrder: false,
  },
  'where-you-meet-state': {
    at: 'collected',
    coloured: true,
    checks: false,
    discount: false,
    table: false,
    secondOrder: true,
  },
};
const RESTING: Look = {
  at: 'placed',
  coloured: true,
  checks: false,
  discount: false,
  table: false,
  secondOrder: false,
};

const PANEL_Z = -2.2;
const ARROW = 0.12;

/** Arrows between the pads: along the row, and the two cancel arrows down to the front pad. */
const ARROWS: readonly { position: Vec3; size: Vec3 }[] = [
  { position: [-3, 0.08, 0], size: [1.6, ARROW, ARROW] },
  { position: [0, 0.08, 0], size: [1.6, ARROW, ARROW] },
  { position: [3, 0.08, 0], size: [1.6, ARROW, ARROW] },
  { position: [-4.5, 0.08, 1.6], size: [ARROW, ARROW, 1.6] },
  { position: [-1.5, 0.08, 1.6], size: [ARROW, ARROW, 1.6] },
  { position: [-3, 0.08, 2.4], size: [3, ARROW, ARROW] },
];

function cupOn(stage: StageId): Vec3 {
  const [x, , z] = STAGES[stage].position;
  return [x, 0.47, z];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const look = (stepId !== null ? LOOKS[stepId] : undefined) ?? RESTING;
  const lit = BUTTONS[look.at];
  const cup = cupOn(look.at);

  return (
    <>
      <Lights />
      <Floor />

      {/* The stage pads: grey strings at first, then one class (and colour) each */}
      {STAGE_IDS.map((id) => (
        <Block
          key={`stage-${id}`}
          position={STAGES[id].position}
          size={[1.6, 0.12, 1.6]}
          color={look.coloured ? STAGES[id].color : palette.slate}
          highlighted={highlight.has('stages') || highlight.has(id) || (id === look.at && highlight.has('order'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The allowed moves */}
      {ARROWS.map((arrow, i) => (
        <Block
          key={`arrow-${i}`}
          position={arrow.position}
          size={arrow.size}
          color={palette.slate}
          highlighted={highlight.has('arrows')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The order: a cup that moves from pad to pad */}
      <Block
        position={cup}
        size={[0.5, 0.7, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('order')}
        reducedMotion={reducedMotion}
      />
      {look.secondOrder ? (
        <Block
          position={cupOn('cancelled')}
          size={[0.5, 0.7, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('cancelled')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* A discount strategy, dropped on from outside */}
      {look.discount ? (
        <Block
          position={[cup[0] + 0.55, 0.2, cup[2] + 0.45]}
          size={[0.45, 0.08, 0.32]}
          color={palette.pink}
          highlighted={highlight.has('discount')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The till panel and its four buttons, lit for the current stage */}
      <Block
        position={[0, 1, PANEL_Z]}
        size={[6.4, 1.6, 0.3]}
        color={palette.slate}
        highlighted={highlight.has('buttons')}
        reducedMotion={reducedMotion}
      />
      {BUTTON_IDS.map((id, i) => (
        <Block
          key={`button-${id}`}
          position={[-2.4 + i * 1.6, 1, PANEL_Z + 0.2]}
          size={[1.2, 0.5, 0.12]}
          color={lit.includes(id) ? palette.yellow : palette.floor}
          highlighted={highlight.has('buttons') && lit.includes(id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Six status checks, one for each method that reads the status string */}
      {look.checks
        ? [0, 1, 2, 3, 4, 5].map((i) => (
            <Block
              key={`check-${i}`}
              position={[-2.75 + i * 1.1, 2.3, PANEL_Z]}
              size={[0.6, 0.4, 0.3]}
              color={palette.pink}
              highlighted={highlight.has('checks')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* A dictionary of allowed moves: three rows, one for each stage that has moves */}
      {look.table
        ? [0, 1, 2].map((row) =>
            [0, 1].map((col) => (
              <Block
                key={`table-${row}-${col}`}
                position={[1.6 + col * 1.3, 0.05, 1.9 + row * 0.6]}
                size={[1.2, 0.08, 0.5]}
                color={palette.yellow}
                highlighted={highlight.has('table')}
                reducedMotion={reducedMotion}
              />
            )),
          )
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
