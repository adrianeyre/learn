import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './immutability.meta';

/**
 * Functional Programming Concepts · Immutability — a row of teal sales (bar heights are quantities) with two violet
 * name posts pointing at it. One post sorts the row in place and the other sees it reordered; an orange default tray
 * doubles the row. Then the row is sealed: slate lids freeze each sale, sorted makes a new row behind it, replace
 * makes a new sale beside the old one, and a slate tuple with a pink list inside shows frozen is only skin deep.
 */

const ORDER = [
  'values-that-can-change',
  'two-names-one-list',
  'mutable-default-argument',
  'tuples',
  'frozen-dataclasses',
  'replace-makes-new-values',
  'frozen-is-skin-deep',
  'immutability-in-practice',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const QUANTITIES = [1, 2, 1, 3, 6];
const SORTED = [...QUANTITIES].sort((a, b) => b - a);
const GAP = 1.1;
const ROW_X = -3.6;

function height(quantity: number): number {
  return 0.3 + quantity * 0.25;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shown = reached(stepId, 'values-that-can-change');
  const shared = reached(stepId, 'two-names-one-list');
  const doubled = stepId === 'mutable-default-argument';
  const fixed = reached(stepId, 'tuples');
  const frozen = reached(stepId, 'frozen-dataclasses');
  const replaced = reached(stepId, 'replace-makes-new-values');
  const skinDeep = reached(stepId, 'frozen-is-skin-deep');
  // Sorted in place (changed under everyone's feet) until the tuples Step fixes it.
  const front = shared && !fixed ? SORTED : QUANTITIES;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The day's sales: one bar per sale, as tall as its quantity */}
      {front.map((quantity, i) => (
        <Block
          key={`sale-${i}`}
          position={[ROW_X + i * GAP, shown ? height(quantity) / 2 : HIDDEN_Y, 0]}
          size={[0.7, height(quantity), 0.7]}
          color={shared && !fixed && i === 0 ? palette.pink : palette.teal}
          highlighted={highlight.has('sales') || (i === 0 && highlight.has('first-sale'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Slate lids: each sale frozen */}
      {front.map((quantity, i) => (
        <Block
          key={`lid-${i}`}
          position={[ROW_X + i * GAP, frozen ? height(quantity) + 0.08 : HIDDEN_Y, 0]}
          size={[0.8, 0.12, 0.8]}
          color={palette.slate}
          highlighted={highlight.has('frozen')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Two names for the same list: daily_report and biggest_order */}
      <Block
        position={[ROW_X - 1.4, shared ? 0.9 : HIDDEN_Y, 0.9]}
        size={[0.3, 1.8, 0.3]}
        color={palette.violet}
        highlighted={highlight.has('names')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ROW_X - 1.4, shared ? 0.9 : HIDDEN_Y, -0.9]}
        size={[0.3, 1.8, 0.3]}
        color={palette.violet}
        highlighted={highlight.has('names')}
        reducedMotion={reducedMotion}
      />

      {/* The shared default list: an orange tray, and a second day's sales piled onto it */}
      <Block
        position={[ROW_X + 2 * GAP + 2.75, doubled ? 0.05 : HIDDEN_Y, 0]}
        size={[11, 0.1, 1.1]}
        color={palette.orange}
        highlighted={highlight.has('default')}
        reducedMotion={reducedMotion}
      />
      {QUANTITIES.map((quantity, i) => (
        <Block
          key={`again-${i}`}
          position={[ROW_X + (i + 5) * GAP, doubled ? height(quantity) / 2 + 0.1 : HIDDEN_Y, 0]}
          size={[0.7, height(quantity), 0.7]}
          color={palette.orange}
          highlighted={highlight.has('default')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* sorted() makes a new row behind, and the original row keeps its order */}
      {SORTED.map((quantity, i) => (
        <Block
          key={`sorted-${i}`}
          position={[ROW_X + i * GAP, fixed ? height(quantity) / 2 : HIDDEN_Y, -2.2]}
          size={[0.5, height(quantity), 0.5]}
          color={palette.yellow}
          highlighted={highlight.has('new-copy')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* replace(): a new, tidied sale beside the old one */}
      <Block
        position={[3.4, replaced ? height(2) / 2 : HIDDEN_Y, 1.6]}
        size={[0.7, height(2), 0.7]}
        color={palette.yellow}
        highlighted={highlight.has('replace')}
        reducedMotion={reducedMotion}
      />

      {/* Skin deep: a slate tuple with a pink list inside it that still grows */}
      <Block
        position={[4.2, skinDeep ? 0.3 : HIDDEN_Y, -1.4]}
        size={[1.2, 0.6, 1.2]}
        color={palette.slate}
        highlighted={highlight.has('tuple')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[4.2, skinDeep ? 1 : HIDDEN_Y, -1.4]}
        size={[0.5, stepId === 'frozen-is-skin-deep' ? 0.9 : 0.5, 0.5]}
        color={palette.pink}
        highlighted={highlight.has('inner-list')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
