import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './triggers-events.meta';

/**
 * CI/CD with GitHub Actions · Triggers & Events — the Hello workflow stands like a page on a violet folder on the
 * right. Four event sources sit in four lanes on the left (push, pull_request, a workflow_dispatch button and a
 * schedule clock). Two slate gates stand across the push lane (branches, then paths-ignore). Pulses travel along the
 * lanes to the page; a pink README-only push stops at the path gate.
 */

const ORDER = [
  'events-start-workflows',
  'push-and-branch-filters',
  'path-filters',
  'pull-request',
  'workflow-dispatch',
  'schedule',
  'choose-the-triggers',
  'test-the-filters',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const SOURCE_X = -4.6;
const FILE_X = 3.6;
const BRANCH_GATE_X = -2.2;
const PATH_GATE_X = -0.8;

/** The four lanes, back to front: push, pull_request, workflow_dispatch and schedule. */
const LANES = {
  push: -2.1,
  pullRequest: -0.7,
  button: 0.7,
  clock: 2.1,
} as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shown = reached(stepId, 'events-start-workflows');
  const branchGate = reached(stepId, 'push-and-branch-filters');
  const pathGate = reached(stepId, 'path-filters');
  const prPulse = reached(stepId, 'pull-request');
  const pressed = stepId === 'workflow-dispatch';
  const buttonPulse = reached(stepId, 'workflow-dispatch');
  const clockPulse = reached(stepId, 'schedule');
  const onLit = reached(stepId, 'choose-the-triggers');
  const done = reached(stepId, 'test-the-filters');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The Hello workflow: a page on its .github/workflows folder, with the on band near the top */}
      <Block
        position={[FILE_X, shown ? 0.3 : HIDDEN_Y, 0]}
        size={[2.4, 0.6, 5.4]}
        color={palette.violet}
        highlighted={highlight.has('file')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[FILE_X, shown ? 1.9 : HIDDEN_Y - 2, 0]}
        size={[0.1, 2.6, 2]}
        color={done ? palette.teal : palette.floor}
        highlighted={highlight.has('file')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[FILE_X - 0.08, shown ? 2.7 : HIDDEN_Y, 0]}
        size={[0.06, 0.3, 1.4]}
        color={onLit ? palette.yellow : palette.slate}
        highlighted={highlight.has('on-band')}
        reducedMotion={reducedMotion}
      />

      {/* The four event sources */}
      <Block
        position={[SOURCE_X, shown ? 0.4 : HIDDEN_Y, LANES.push]}
        size={[1, 0.8, 0.9]}
        color={palette.orange}
        highlighted={highlight.has('sources') || highlight.has('push')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SOURCE_X, shown ? 0.4 : HIDDEN_Y, LANES.pullRequest]}
        size={[1, 0.8, 0.9]}
        color={palette.violet}
        highlighted={highlight.has('sources') || highlight.has('pull-request')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SOURCE_X, shown ? (pressed ? 0.15 : 0.3) : HIDDEN_Y, LANES.button]}
        size={[1, pressed ? 0.3 : 0.6, 0.9]}
        color={palette.yellow}
        highlighted={highlight.has('sources') || highlight.has('button')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SOURCE_X, shown ? 0.6 : HIDDEN_Y, LANES.clock]}
        size={[1, 1.2, 0.3]}
        color={palette.teal}
        highlighted={highlight.has('sources') || highlight.has('clock')}
        reducedMotion={reducedMotion}
      />

      {/* The lanes on the floor */}
      {Object.values(LANES).map((z) => (
        <Block
          key={`lane-${z}`}
          position={[-0.5, shown ? 0.03 : HIDDEN_Y, z]}
          size={[7.4, 0.06, 0.5]}
          color={palette.floor}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The push lane's two gates: branches: [main], then paths-ignore: '**.md' */}
      <Block
        position={[BRANCH_GATE_X, branchGate ? 0.6 : HIDDEN_Y, LANES.push]}
        size={[0.2, 1.2, 1.1]}
        color={palette.slate}
        highlighted={highlight.has('branch-gate')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PATH_GATE_X, pathGate ? 0.6 : HIDDEN_Y, LANES.push]}
        size={[0.2, 1.2, 1.1]}
        color={palette.slate}
        highlighted={highlight.has('path-gate')}
        reducedMotion={reducedMotion}
      />

      {/* A push that only changed README.md, stopped in front of the path gate */}
      <Block
        position={[PATH_GATE_X - 0.5, pathGate ? 0.3 : HIDDEN_Y, LANES.push]}
        size={[0.5, 0.3, 0.4]}
        color={palette.pink}
        highlighted={highlight.has('readme')}
        reducedMotion={reducedMotion}
      />

      {/* Pulses that reach the workflow */}
      <Block
        position={[prPulse ? FILE_X - 1.2 : SOURCE_X, prPulse ? 0.3 : HIDDEN_Y, LANES.pullRequest]}
        size={[0.5, 0.3, 0.4]}
        color={palette.violet}
        highlighted={highlight.has('pr-pulse') || highlight.has('pull-request')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[buttonPulse ? FILE_X - 1.2 : SOURCE_X, buttonPulse ? 0.3 : HIDDEN_Y, LANES.button]}
        size={[0.5, 0.3, 0.4]}
        color={palette.yellow}
        highlighted={highlight.has('button')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[clockPulse ? FILE_X - 1.2 : SOURCE_X, clockPulse ? 0.3 : HIDDEN_Y, LANES.clock]}
        size={[0.5, 0.3, 0.4]}
        color={palette.teal}
        highlighted={highlight.has('clock')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
