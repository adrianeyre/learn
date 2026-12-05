import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './narrowing-it-down.meta';

/**
 * Debugging & Troubleshooting · Narrowing It Down — Saturday's 64 orders as a row of small blocks. Each halving
 * sinks the half that works, until only order 1243 (the 43rd) is left, in pink. Its parts (two items and their
 * quantities) then come apart, leaving the quantity written as text. Behind the row, the day report's five steps
 * stand in a line: the bills step is stubbed (grey), the crash moves to top sellers (pink) and the busiest hour
 * works (teal).
 */

const HIDDEN_Y = -2;
const ORDER_COUNT = 64;
const BAD = 42; // the 43rd line, order 1243
const SPACING = 0.15;
const ROW_Y = 0.2;

// Which orders are still suspects at each shot: [first, last], counting from 0.
const KEPT: Record<string, readonly [number, number]> = {
  'one-in-a-crowd': [0, 63],
  'halve-the-input': [32, 63],
  'keep-halving': [BAD, BAD],
  'delta-debugging': [BAD, BAD],
  'halve-the-code': [BAD, BAD],
  'check-your-assumptions': [BAD, BAD],
  'what-to-halve': [0, 63],
};

const STEPS = ['bills', 'takings', 'points', 'sellers', 'busiest'] as const;

function orderX(index: number): number {
  return (index - (ORDER_COUNT - 1) / 2) * SPACING;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const kept = stepId === null ? null : KEPT[stepId];
  const single = kept !== null && kept !== undefined && kept[0] === kept[1];
  const opened = stepId === 'delta-debugging' || stepId === 'check-your-assumptions';
  const fixed = stepId === 'check-your-assumptions' || stepId === 'what-to-halve';
  const pipelineShown = stepId === 'halve-the-code' || stepId === 'what-to-halve';
  const stubbed = stepId === 'halve-the-code';
  const badX = orderX(BAD);

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* Saturday's orders: the suspects stay on the counter, the ones ruled out sink away */}
      {Array.from({ length: ORDER_COUNT }, (_, index) => {
        const isSuspect = kept !== null && kept !== undefined && index >= kept[0] && index <= kept[1];
        const isBad = index === BAD;
        const lifted = single && isBad && !opened;
        return (
          <Block
            key={`order-${index}`}
            position={[orderX(index), isSuspect && !(isBad && opened) ? (lifted ? 0.5 : ROW_Y) : HIDDEN_Y, 0]}
            size={lifted ? [0.4, 0.4, 0.4] : [0.11, 0.4, 0.3]}
            color={isBad && single && !fixed ? palette.pink : palette.violet}
            highlighted={
              (isSuspect && highlight.has('orders')) ||
              (isSuspect && highlight.has('kept')) ||
              (isBad && highlight.has('bad-order'))
            }
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Order 1243 opened into its parts: two items (violet), and their quantities (pink while they're text) */}
      {[0, 1].map((part) => (
        <Block
          key={`item-${part}`}
          position={[badX - 0.6 + part * 1.2, opened ? 0.3 : HIDDEN_Y, 0]}
          size={[0.8, 0.5, 0.5]}
          color={palette.violet}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[badX, opened ? 0.95 : HIDDEN_Y, 0]}
        size={[0.45, 0.45, 0.45]}
        color={fixed ? palette.teal : palette.pink}
        highlighted={highlight.has('quantity')}
        reducedMotion={reducedMotion}
      />

      {/* The day report's pipeline, behind the counter */}
      {STEPS.map((step, index) => {
        let color: string = palette.violet;
        if (stubbed && step === 'bills') color = palette.slate;
        else if (stubbed && step === 'sellers') color = palette.pink;
        else if (step === 'busiest' || !stubbed) color = palette.teal;
        return (
          <Block
            key={step}
            position={[(index - 2) * 1.5, pipelineShown ? 0.45 : HIDDEN_Y, -2.5]}
            size={[1.2, 0.9, 0.9]}
            color={color}
            highlighted={
              (step === 'bills' && highlight.has('stub')) ||
              (step === 'sellers' && highlight.has('sellers')) ||
              highlight.has('pipeline')
            }
            reducedMotion={reducedMotion}
          />
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
