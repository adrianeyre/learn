import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './print-debugging-and-logging.meta';

/**
 * Debugging & Troubleshooting · Print Debugging & Logging — the café's bill as a pipeline of four stages in a row
 * (subtotal, meal deal, happy hour, voucher) ending in the total. Lamps above the stages light up as their values
 * are printed: the meal deal's is pink (the first wrong value) and the voucher's orange (a knock-on victim). Printed
 * values spill onto the receipt; a ladder of logging levels rises; after the fix the stages turn teal and the lamps
 * stay, dimmed, until --debug. Last, a caught exception is logged with its traceback stacked under it.
 */

const HIDDEN_Y = -2;
const STEPS = [
  'the-wrong-bill',
  'print-it-well',
  'print-the-pipeline',
  'trouble-with-print',
  'logging-levels',
  'keep-the-logging',
  'logging-exceptions',
] as const;

const LEVELS = [0, 1, 2, 3, 4]; // DEBUG, INFO, WARNING, ERROR, CRITICAL

function stage(stepId: string | null): number {
  return STEPS.indexOf(stepId as (typeof STEPS)[number]);
}

interface Stage {
  id: 'subtotal' | 'meal-deal' | 'happy-hour' | 'voucher';
  x: number;
}

const STAGES: readonly Stage[] = [
  { id: 'subtotal', x: -2.7 },
  { id: 'meal-deal', x: -0.9 },
  { id: 'happy-hour', x: 0.9 },
  { id: 'voucher', x: 2.7 },
];

function stageColor(id: Stage['id'], at: number): string {
  const fixed = at >= 5;
  const found = at >= 2;
  if (fixed) return palette.teal;
  if (found && id === 'meal-deal') return palette.pink;
  if (found && id === 'voucher') return palette.orange;
  return palette.violet;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stage(stepId);
  const lampsShown = at >= 2;
  const fixed = at >= 5;
  const levelsShown = at >= 4;

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The four stages of the bill */}
      {STAGES.map((s) => (
        <Block
          key={s.id}
          position={[s.x, 0.45, 0]}
          size={[1.3, 0.9, 1.1]}
          color={stageColor(s.id, at)}
          highlighted={highlight.has(s.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The total, at the end of the pipeline */}
      <Block
        position={[4.4, 0.35, 0]}
        size={[0.8, 0.7, 0.8]}
        color={fixed ? palette.teal : palette.pink}
        highlighted={highlight.has('total')}
        reducedMotion={reducedMotion}
      />

      {/* One print at the end of checkout, before the lamps over each stage */}
      <Block
        position={at === 1 ? [3.55, 1.6, 0] : [3.55, HIDDEN_Y, 0]}
        size={[0.4, 0.4, 0.4]}
        color={palette.yellow}
        highlighted={highlight.has('print-lamp')}
        reducedMotion={reducedMotion}
      />

      {/* A lamp above each stage: lit while printing, dim (see-through) once kept as switched-off debug logging */}
      {STAGES.map((s) => (
        <Block
          key={`lamp-${s.id}`}
          position={lampsShown ? [s.x, 1.5, 0] : [s.x, HIDDEN_Y, 0]}
          size={[0.45, 0.45, 0.45]}
          color={palette.yellow}
          opacity={fixed ? 0.4 : 1}
          highlighted={highlight.has('lamps') || (!fixed && highlight.has(s.id))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The receipt, with printed values spilling onto it */}
      <Block
        position={at === 3 ? [4.4, 1.3, 1.4] : [4.4, HIDDEN_Y, 1.4]}
        size={[0.9, 1.6, 0.12]}
        color={palette.floor}
        highlighted={highlight.has('receipt')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at === 3 ? [4.4, 1.8, 1.5] : [4.4, HIDDEN_Y, 1.5]}
        size={[0.8, 0.18, 0.1]}
        color={palette.yellow}
        highlighted={highlight.has('receipt')}
        reducedMotion={reducedMotion}
      />

      {/* The ladder of levels: DEBUG at the bottom up to CRITICAL */}
      {LEVELS.map((level) => (
        <Block
          key={`level-${level}`}
          position={levelsShown ? [-4.6, 0.15 + level * 0.3, 1.6 - level * 0.35] : [-4.6, HIDDEN_Y, 1.6]}
          size={[1, 0.3, 0.35]}
          color={level >= 2 ? palette.orange : palette.slate}
          highlighted={highlight.has('levels')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A caught exception, logged with its traceback stacked under it */}
      {[0, 1, 2].map((frame) => (
        <Block
          key={`frame-${frame}`}
          position={at >= 6 ? [0, 0.15 + frame * 0.3, 2.2] : [0, HIDDEN_Y, 2.2]}
          size={[1.2 - frame * 0.15, 0.25, 0.6]}
          color={palette.violet}
          highlighted={highlight.has('exception')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={at >= 6 ? [0, 1.1, 2.2] : [0, HIDDEN_Y, 2.2]}
        size={[0.8, 0.35, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('exception')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
