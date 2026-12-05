import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './keep-it-simple.meta';

/**
 * Clean Code · Keep It Simple: YAGNI, DRY & KISS — three modules (menu, loyalty and receipts) on platforms. The
 * loyalty module carries speculative pieces (a tier tower, a rail of hooks, a history stack) and a tall tower of
 * reward rule classes; the receipts carry two unused options. The speculative pieces drop away and a teal tests
 * light comes on; the copied drinks lists fly to the menu; the rule tower shrinks into one small block; and a pink
 * bridge between the discount and the VAT appears, then is taken down.
 */

const ORDER = [
  'three-rules',
  'yagni',
  'delete-with-confidence',
  'dry',
  'kiss',
  'wrong-abstraction',
  'rule-of-three',
  'keep-them-in-balance',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -3;
const MENU_X = -4;
const LOYALTY_X = 0;
const RECEIPTS_X = 4;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const deleted = reached(stepId, 'delete-with-confidence');
  const merged = reached(stepId, 'kiss');
  const bridged = stepId === 'wrong-abstraction';

  const speculative = highlight.has('speculative');
  const modules = highlight.has('modules');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Three module platforms */}
      {[MENU_X, LOYALTY_X, RECEIPTS_X].map((x, i) => (
        <Block
          key={`platform-${i}`}
          position={[x, 0.1, 0]}
          size={[3, 0.2, 2.6]}
          color={palette.slate}
          highlighted={modules}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Menu: the price list */}
      <Block
        position={[MENU_X - 0.6, 0.5, 0]}
        size={[1.2, 0.6, 1.6]}
        color={palette.yellow}
        reducedMotion={reducedMotion}
      />

      {/* The drinks lists: one on the menu, and copies on loyalty and receipts until they merge into it */}
      <Block
        position={[MENU_X + 0.8, merged ? 0.75 : 0.45, 0]}
        size={[0.8, merged ? 1.1 : 0.5, 0.8]}
        color={palette.teal}
        highlighted={highlight.has('drinks')}
        reducedMotion={reducedMotion}
      />
      {[LOYALTY_X + 0.9, RECEIPTS_X - 0.9].map((x, i) => (
        <Block
          key={`drinks-copy-${i}`}
          position={merged ? [MENU_X + 0.8, HIDDEN_Y, 0] : [x, 0.45, 0.8]}
          size={[0.6, 0.5, 0.6]}
          color={palette.teal}
          highlighted={highlight.has('drinks')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Loyalty: the card itself */}
      <Block
        position={[LOYALTY_X - 0.8, 0.3, 0.6]}
        size={[1, 0.2, 0.7]}
        color={palette.violet}
        reducedMotion={reducedMotion}
      />

      {/* Loyalty: the reward rule tower, which shrinks to one small add_stamps block */}
      <Block
        position={[LOYALTY_X + 0.2, merged ? 0.4 : 1.3, -0.5]}
        size={merged ? [0.6, 0.4, 0.6] : [0.8, 2.2, 0.8]}
        color={palette.orange}
        highlighted={highlight.has('add-stamps')}
        reducedMotion={reducedMotion}
      />

      {/* Loyalty: speculative pieces (tier tower, hooks rail, history stack) */}
      <Block
        position={[LOYALTY_X - 1.1, deleted ? HIDDEN_Y : 1.0, -0.6]}
        size={[0.4, 1.6, 0.4]}
        color={palette.yellow}
        highlighted={speculative}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((h) => (
        <Block
          key={`hook-${h}`}
          position={[LOYALTY_X - 0.9 + h * 0.6, deleted ? HIDDEN_Y : 1.6, 1.1]}
          size={[0.25, 0.25, 0.25]}
          color={palette.pink}
          highlighted={speculative}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[LOYALTY_X, deleted ? HIDDEN_Y : 1.45, 1.1]}
        size={[1.6, 0.06, 0.06]}
        color={palette.slate}
        highlighted={speculative}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((s) => (
        <Block
          key={`history-${s}`}
          position={[LOYALTY_X + 1.1, deleted ? HIDDEN_Y : 0.3 + s * 0.22, -0.6]}
          size={[0.6, 0.18, 0.5]}
          color={palette.slate}
          highlighted={speculative}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Receipts: the receipt, the discount and VAT blocks, and two unused options */}
      <Block
        position={[RECEIPTS_X + 0.3, 0.6, 0]}
        size={[0.9, 0.8, 1.2]}
        color={palette.violet}
        reducedMotion={reducedMotion}
      />
      {[-0.7, 0.7].map((z, i) => (
        <Block
          key={`rate-${i}`}
          position={[RECEIPTS_X + 1.2, 0.45, z]}
          size={[0.45, 0.5, 0.45]}
          color={i === 0 ? palette.orange : palette.yellow}
          highlighted={highlight.has('discount-vat') || highlight.has('bridge')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[RECEIPTS_X + 1.2, bridged ? 0.85 : HIDDEN_Y, 0]}
        size={[0.3, 0.15, 1.8]}
        color={palette.pink}
        highlighted={highlight.has('bridge')}
        reducedMotion={reducedMotion}
      />
      {[0, 1].map((o) => (
        <Block
          key={`option-${o}`}
          position={[RECEIPTS_X - 0.7 + o * 0.5, deleted ? HIDDEN_Y : 0.35, -0.8]}
          size={[0.3, 0.3, 0.3]}
          color={palette.slate}
          highlighted={speculative}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The tests: a teal light on a post */}
      <Block
        position={[0, deleted ? 0.6 : HIDDEN_Y, 2.4]}
        size={[0.3, 1.2, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, deleted ? 1.45 : HIDDEN_Y, 2.4]}
        size={[0.55, 0.45, 0.55]}
        color={palette.teal}
        highlighted={highlight.has('tests')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
