import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './small-focused-functions.meta';

/**
 * Clean Code · Small, Focused Functions — make_receipt starts as a long bar of twelve stripes, two for each of six
 * jobs, woven together. The stripes sort by job, then lift out into six helper towers (the discount first), leaving a
 * short top function with one coloured call per job. Eight argument cubes become fewer, a hidden stamp moves from the
 * function to main(), and a teal light shows the tests pass.
 */

const ORDER = [
  'one-thing',
  'one-level-of-abstraction',
  'extract-function',
  'read-like-a-recipe',
  'short-argument-lists',
  'no-hidden-side-effects',
  'how-small',
  'compare-with-lesson-3-done',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const DISCOUNT = 3;

/** One colour per job: prices, kitchen, item lines, discount, totals, stamps. */
const JOB_COLORS = [palette.yellow, palette.slate, palette.orange, palette.pink, palette.teal, palette.violet] as const;

/** The job of each of the twelve stripes, in the order they're woven into the long function. */
const WOVEN = [0, 2, 1, 0, 2, 3, 4, 3, 4, 5, 1, 5] as const;

/** Where each stripe sits once sorted: stripes of the same job side by side. */
function sortedIndex(stripe: number): number {
  const job = WOVEN[stripe]!;
  const earlierOfSameJob = WOVEN.slice(0, stripe).filter((j) => j === job).length;
  return job * 2 + earlierOfSameJob;
}

function helperX(job: number): number {
  return -3 + job * 1.2;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const sorted = reached(stepId, 'one-level-of-abstraction');
  const discountOut = reached(stepId, 'extract-function');
  const allOut = reached(stepId, 'read-like-a-recipe');
  const fewerArgs = reached(stepId, 'short-argument-lists');
  const stampMoved = reached(stepId, 'no-hidden-side-effects');
  const done = reached(stepId, 'compare-with-lesson-3-done');

  function extracted(job: number): boolean {
    return allOut || (discountOut && job === DISCOUNT);
  }

  function stripePosition(stripe: number): Vec3 {
    const job = WOVEN[stripe]!;
    if (extracted(job)) {
      const level = sortedIndex(stripe) % 2;
      return [helperX(job), 0.25 + level * 0.5, 2.2];
    }
    const slot = sorted ? sortedIndex(stripe) : stripe;
    return [-2.75 + slot * 0.5, 0.35, 0];
  }

  /** Argument cubes: order, discount_code, card_number, kitchen, width, currency, save_to, lang. */
  function argPosition(arg: number): Vec3 {
    if (fewerArgs && (arg === 4 || arg === 5)) return [-1 + (arg - 4) * 0.9, 0.2, -1.8];
    return [-4.2, 0.2, -1.75 + arg * 0.5];
  }

  function argColor(arg: number): string {
    if (fewerArgs && (arg === 4 || arg === 5)) return palette.yellow;
    if (fewerArgs && arg === 2) return palette.violet;
    return palette.slate;
  }

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The function's base: long at first, short once every job is extracted */}
      <Block
        position={[0, allOut ? HIDDEN_Y : 0.05, 0]}
        size={[6.4, 0.1, 1.2]}
        color={palette.orange}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, allOut ? 0.05 : HIDDEN_Y, 0]}
        size={[4, 0.1, 1.2]}
        color={palette.orange}
        highlighted={highlight.has('stubs')}
        reducedMotion={reducedMotion}
      />

      {/* The twelve stripes: woven, then sorted, then lifted out into helper towers */}
      {WOVEN.map((job, stripe) => (
        <Block
          key={`stripe-${stripe}`}
          position={stripePosition(stripe)}
          size={[0.48, 0.48, 1]}
          color={stepId === null ? palette.slate : JOB_COLORS[job]!}
          highlighted={
            highlight.has('slices') || highlight.has(`job-${job}`) || (highlight.has('helpers') && extracted(job))
          }
          reducedMotion={reducedMotion}
        />
      ))}

      {/* One thin call mark in the top function for each extracted job */}
      {JOB_COLORS.map((color, job) => (
        <Block
          key={`stub-${job}`}
          position={[-1.5 + job * 0.6, extracted(job) ? 0.18 : HIDDEN_Y, 0]}
          size={[0.4, 0.15, 0.7]}
          color={color}
          highlighted={highlight.has('stubs') || highlight.has(`stub-${job}`)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Eight argument cubes */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((arg) => (
        <Block
          key={`arg-${arg}`}
          position={argPosition(arg)}
          size={[0.35, 0.35, 0.35]}
          color={argColor(arg)}
          opacity={fewerArgs && (arg === 3 || arg === 6 || arg === 7) ? 0.35 : 1}
          highlighted={highlight.has('args')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The loyalty card, and the stamp: hidden in the function's end, then on main() */}
      <Block position={[4.4, 0.06, 0]} size={[0.9, 0.12, 0.6]} color={palette.violet} reducedMotion={reducedMotion} />
      <Block
        position={stampMoved ? [4.4, 0.85, 1.8] : [3.6, 0.3, 0]}
        size={[0.3, 0.3, 0.3]}
        color={palette.pink}
        highlighted={highlight.has('stamp')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[4.4, stampMoved ? 0.35 : HIDDEN_Y, 1.8]}
        size={[0.8, 0.7, 0.8]}
        color={palette.teal}
        highlighted={highlight.has('main')}
        reducedMotion={reducedMotion}
      />

      {/* The tests: a teal light on a post */}
      <Block
        position={[4.4, done ? 0.6 : HIDDEN_Y, -1.6]}
        size={[0.3, 1.2, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[4.4, done ? 1.45 : HIDDEN_Y, -1.6]}
        size={[0.55, 0.45, 0.55]}
        color={palette.teal}
        highlighted={highlight.has('tests')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
