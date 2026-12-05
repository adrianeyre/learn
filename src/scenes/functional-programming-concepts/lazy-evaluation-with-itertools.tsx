import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './lazy-evaluation-with-itertools.meta';

/**
 * Functional Programming Concepts · Lazy Evaluation with itertools — a slate conveyor belt carries an endless row of
 * teal receipts, beside an orange memory tower for the eager report. A violet islice gate lets three through; the belt
 * comes up empty when read twice; groupby colours each receipt's run of lines while an accumulate bar rises; yellow
 * files feed the belt through chain; then the memory tower shrinks to a stub beside a violet summary box.
 */

const ORDER = [
  'eager-and-lazy',
  'measure-the-memory',
  'infinite-iterators',
  'read-only-once',
  'groupby-and-accumulate',
  'chain-many-files',
  'one-pass-report',
  'when-to-be-lazy',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const TOWER_X = -5;
const BELT_START = -2.5;
const BELT_LENGTH = 9;
const RECEIPTS = 14;
const GATE_X = 0;
// The first receipt past the islice gate: receipts sit at BELT_START + 0.4 + i * 0.62.
const FIRST_PAST_GATE = 4;
// Which receipt number each receipt on the belt belongs to: runs of lines that sit next to each other.
const RUNS = [0, 0, 1, 2, 2, 3, 3, 4, 5, 6, 6, 7, 7, 8];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shown = reached(stepId, 'eager-and-lazy');
  const tall = reached(stepId, 'measure-the-memory');
  const sliced = reached(stepId, 'infinite-iterators');
  const usedUp = stepId === 'read-only-once';
  const onlyThree = stepId === 'infinite-iterators' || usedUp;
  const grouped = reached(stepId, 'groupby-and-accumulate');
  const chained = reached(stepId, 'chain-many-files');
  const onePass = reached(stepId, 'one-pass-report');
  const towerHeight = onePass ? 0.3 : tall ? 3.2 : 1.6;

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* Eager: every receipt stacked in one tower of memory */}
      <Block
        position={[TOWER_X, shown ? towerHeight / 2 : HIDDEN_Y, 0]}
        size={[1, towerHeight, 1]}
        color={palette.orange}
        highlighted={highlight.has('tower')}
        reducedMotion={reducedMotion}
      />

      {/* Lazy: a conveyor belt that runs off into the distance */}
      <Block
        position={[BELT_START + BELT_LENGTH / 2, shown ? 0.1 : HIDDEN_Y, 0]}
        size={[BELT_LENGTH, 0.2, 1]}
        color={palette.slate}
        highlighted={highlight.has('belt')}
        reducedMotion={reducedMotion}
      />
      {Array.from({ length: RECEIPTS }, (_, i) => {
        const x = BELT_START + 0.4 + i * 0.62;
        const pastGate = x > GATE_X;
        // islice lets only three receipts past the gate; read a second time, the belt before it is empty.
        const visible = shown && !(onlyThree && pastGate && i > FIRST_PAST_GATE + 2) && !(usedUp && !pastGate);
        const run = RUNS[i] ?? 0;
        const color = grouped ? (run % 2 === 0 ? palette.teal : palette.yellow) : palette.teal;
        return (
          <Block
            key={`receipt-${i}`}
            position={[x, visible ? 0.42 : HIDDEN_Y, 0]}
            size={[0.42, 0.42, 0.42]}
            color={color}
            highlighted={grouped ? highlight.has('groups') : highlight.has('belt')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* islice: a violet gate across the belt */}
      <Block
        position={[GATE_X, sliced ? 0.9 : HIDDEN_Y, -0.6]}
        size={[0.2, 1.4, 0.2]}
        color={palette.violet}
        highlighted={highlight.has('islice')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[GATE_X, sliced ? 0.9 : HIDDEN_Y, 0.6]}
        size={[0.2, 1.4, 0.2]}
        color={palette.violet}
        highlighted={highlight.has('islice')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[GATE_X, sliced ? 1.65 : HIDDEN_Y, 0]}
        size={[0.2, 0.2, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('islice')}
        reducedMotion={reducedMotion}
      />

      {/* Used up: an empty pink tray where the receipts were */}
      <Block
        position={[BELT_START + 1.3, usedUp ? 0.25 : HIDDEN_Y, 0]}
        size={[2.4, 0.08, 1.1]}
        color={palette.pink}
        highlighted={highlight.has('empty')}
        reducedMotion={reducedMotion}
      />

      {/* accumulate: a running total that rises a step at a time */}
      {[0.4, 0.8, 1.2, 1.6].map((height, i) => (
        <Block
          key={`total-${i}`}
          position={[1.2 + i * 0.5, grouped ? height / 2 : HIDDEN_Y, -1.4]}
          size={[0.4, height, 0.4]}
          color={palette.orange}
          highlighted={highlight.has('accumulate')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* chain: files fed onto the start of the belt, one after another */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`file-${i}`}
          position={[BELT_START - 0.9, chained ? 0.35 + i * 0.3 : HIDDEN_Y, 0]}
          size={[0.9, 0.22, 0.9]}
          color={palette.yellow}
          highlighted={highlight.has('files')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* One pass: a summary box at the end of the belt, holding only running totals */}
      <Block
        position={[BELT_START + BELT_LENGTH + 0.8, onePass ? 0.6 : HIDDEN_Y, 0]}
        size={[1.2, 1.2, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('summary')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
