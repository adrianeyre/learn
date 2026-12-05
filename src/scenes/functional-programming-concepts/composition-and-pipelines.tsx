import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './composition-and-pipelines.meta';

/**
 * Functional Programming Concepts · Composition & Pipelines — one long slate block (daily_report) sinks away and
 * small blocks rise in its place, spaced apart, then slide together end to end into one pipeline: an orange reading
 * step, three violet pure steps and an orange printing step. Teal test lights appear over the pure steps, a teal
 * data cube travels along the pipe, and a pink cube shows a step failing somewhere in the middle.
 */

const ORDER = [
  'one-long-function',
  'what-composition-means',
  'pipe-and-compose',
  'small-tested-steps',
  'the-report-as-a-pipeline',
  'readability-trade-offs',
  'pipelines-in-practice',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const STEP = 1.2;

/** The steps of the pipeline, left to right: load_sales, price_all, summarise, format_report, print. */
const STEPS = [
  { id: 'edge', color: palette.orange, pure: false },
  { id: 'pure', color: palette.violet, pure: true },
  { id: 'pure', color: palette.violet, pure: true },
  { id: 'pure', color: palette.violet, pure: true },
  { id: 'edge', color: palette.orange, pure: false },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const long = stepId === 'one-long-function';
  const parts = reached(stepId, 'what-composition-means');
  const joined = reached(stepId, 'pipe-and-compose');
  const tested = reached(stepId, 'small-tested-steps');
  const flowing = reached(stepId, 'the-report-as-a-pipeline');
  const broken = stepId === 'readability-trade-offs';
  const gap = joined ? 0 : 0.6;
  const width = STEPS.length * STEP + (STEPS.length - 1) * gap;
  const left = -width / 2 + STEP / 2;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* One long function doing everything */}
      <Block
        position={[0, long ? 0.5 : HIDDEN_Y, 0]}
        size={[6, 1, 1]}
        color={palette.slate}
        highlighted={highlight.has('long')}
        reducedMotion={reducedMotion}
      />

      {/* Small steps, apart at first, then snapped end to end */}
      {STEPS.map((step, i) => {
        const x = left + i * (STEP + gap);
        return (
          <group key={`step-${i}`}>
            <Block
              position={[x, parts ? 0.45 : HIDDEN_Y, 0]}
              size={[STEP - 0.04, 0.9, 0.9]}
              color={step.color}
              highlighted={highlight.has(step.id)}
              reducedMotion={reducedMotion}
            />
            {step.pure && (
              <Block
                position={[x, tested ? 1.15 : HIDDEN_Y, 0]}
                size={[0.3, 0.3, 0.3]}
                color={palette.teal}
                highlighted={highlight.has('tests')}
                reducedMotion={reducedMotion}
              />
            )}
          </group>
        );
      })}

      {/* Data flowing in at the left end, and the lines coming out at the right */}
      <Block
        position={[left - 1.1, flowing ? 0.25 : HIDDEN_Y, 0]}
        size={[0.5, 0.5, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('data')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-left + 1.1, flowing ? 0.25 : HIDDEN_Y, 0]}
        size={[0.5, 0.5, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('data')}
        reducedMotion={reducedMotion}
      />

      {/* A failing step somewhere in the middle: you can't tell which */}
      <Block
        position={[left + 2 * STEP, broken ? 1.3 : HIDDEN_Y, 0.6]}
        size={[0.35, 0.35, 0.35]}
        color={palette.pink}
        highlighted={highlight.has('error')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
