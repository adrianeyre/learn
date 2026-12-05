import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './dependencies-hooks.meta';

/**
 * Helm & GitOps · Dependencies & Hooks — the violet café chart sits at the back. A pink Redis subchart box docks
 * onto its side, with a yellow Chart.lock card in front. Two platforms in front are dev and prod; only prod gets a
 * pink Redis block beside its teal café Pods. Along the right, a slate timeline bar shows a release's life: an
 * orange smoke-test Job appears after the "objects created" marker, and a yellow test block stands apart.
 */

const ORDER = [
  'why-dependencies',
  'add-a-dependency',
  'configure-a-subchart',
  'what-is-a-hook',
  'smoke-test-hook',
  'helm-test',
  'how-it-fits',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const DEV_X = -3;
const PROD_X = 0.4;
const PLATFORM_Z = 2;
const TIMELINE_X = 4.6;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const chart = reached(stepId, 'why-dependencies');
  const dependency = reached(stepId, 'add-a-dependency');
  const environments = reached(stepId, 'configure-a-subchart');
  const timeline = reached(stepId, 'what-is-a-hook');
  const smokeTest = reached(stepId, 'smoke-test-hook');
  const test = reached(stepId, 'helm-test');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The café's chart (the parent), with the Redis subchart docked on its side */}
      <Block
        position={[-1.4, chart ? 0.6 : HIDDEN_Y, -1.6]}
        size={[2, 1.2, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('chart')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.2, dependency ? 0.45 : HIDDEN_Y, -1.6]}
        size={[1, 0.9, 1]}
        color={palette.pink}
        highlighted={highlight.has('subchart')}
        reducedMotion={reducedMotion}
      />
      {/* Chart.lock: a yellow card pinning the subchart's version */}
      <Block
        position={[0.2, dependency ? 0.35 : HIDDEN_Y, -0.9]}
        size={[0.8, 0.5, 0.08]}
        color={palette.yellow}
        highlighted={highlight.has('lock')}
        reducedMotion={reducedMotion}
      />

      {/* dev and prod: the same chart, but only prod's values switch Redis on */}
      <Block
        position={[DEV_X, environments ? 0.1 : HIDDEN_Y, PLATFORM_Z]}
        size={[2.6, 0.2, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('dev')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[DEV_X, environments ? 0.5 : HIDDEN_Y, PLATFORM_Z]}
        size={[0.6, 0.6, 0.6]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PROD_X, environments ? 0.1 : HIDDEN_Y, PLATFORM_Z]}
        size={[3.2, 0.2, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('prod')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((pod) => (
        <Block
          key={`prod-pod-${pod}`}
          position={[PROD_X - 1.1 + pod * 0.75, environments ? 0.5 : HIDDEN_Y, PLATFORM_Z]}
          size={[0.55, 0.6, 0.55]}
          color={palette.teal}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[PROD_X + 1.15, environments ? 0.55 : HIDDEN_Y, PLATFORM_Z]}
        size={[0.6, 0.7, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('subchart')}
        reducedMotion={reducedMotion}
      />

      {/* A release's timeline: before the objects, the objects, after them */}
      <Block
        position={[TIMELINE_X, timeline ? 0.08 : HIDDEN_Y, 0]}
        size={[0.5, 0.16, 5]}
        color={palette.slate}
        highlighted={highlight.has('timeline')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[TIMELINE_X, timeline ? 0.35 : HIDDEN_Y, 0]}
        size={[0.9, 0.4, 0.12]}
        color={palette.violet}
        highlighted={highlight.has('timeline')}
        reducedMotion={reducedMotion}
      />
      {/* pre- hooks sit before the marker (a ghost slot), post- hooks after it */}
      <Block
        position={[TIMELINE_X, timeline ? 0.3 : HIDDEN_Y, -1.5]}
        size={[0.5, 0.4, 0.5]}
        color={palette.floor}
        highlighted={highlight.has('pre-hook')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[TIMELINE_X, smokeTest ? 0.4 : HIDDEN_Y, 1.5]}
        size={[0.6, 0.6, 0.6]}
        color={palette.orange}
        highlighted={highlight.has('smoke-test')}
        reducedMotion={reducedMotion}
      />

      {/* The test hook: off the timeline, run only when asked */}
      <Block
        position={[TIMELINE_X + 1.4, test ? 0.35 : HIDDEN_Y, 2]}
        size={[0.5, 0.5, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('test')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
