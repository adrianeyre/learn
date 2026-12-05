import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './choosing-a-concurrency-model.meta';

/**
 * Concurrency & Async · Choosing a Model — a slate question block at the front; a yellow path forks to four
 * destinations: no concurrency (slate, left), processes (teal), asyncio (violet) and threads (orange). Later Steps add
 * timing bars, workers sized by cost, pink bug markers, and yellow bridges from asyncio to threads and processes.
 */

const ORDER = [
  'do-you-need-it',
  'the-decision-guide',
  'compare-the-models',
  'how-many-tasks',
  'what-libraries-exist',
  'bugs-by-model',
  'mixing-models',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const BACK = -2.6;
const DESTINATIONS = [
  { id: 'processes', x: -3, color: palette.teal, seconds: 0.5, workers: 2, size: 0.55, bugs: 0 },
  { id: 'asyncio', x: 0.5, color: palette.violet, seconds: 0.3, workers: 8, size: 0.2, bugs: 1 },
  { id: 'threads', x: 4, color: palette.orange, seconds: 0.8, workers: 4, size: 0.35, bugs: 3 },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const none = reached(stepId, 'do-you-need-it');
  const guide = reached(stepId, 'the-decision-guide');
  const timings = reached(stepId, 'compare-the-models');
  const workers = reached(stepId, 'how-many-tasks');
  const bugs = reached(stepId, 'bugs-by-model');
  const links = reached(stepId, 'mixing-models');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The first question */}
      <Block position={[0, 0.5, 3]} size={[1.2, 1, 1.2]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* "Fast enough": a short path left to no concurrency */}
      <Block
        position={[-3.2, none ? 0.04 : HIDDEN_Y, 3]}
        size={[4.4, 0.08, 0.4]}
        color={palette.yellow}
        highlighted={highlight.has('none')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-6, none ? 0.4 : HIDDEN_Y, 3]}
        size={[1, 0.8, 1]}
        color={palette.slate}
        highlighted={highlight.has('none')}
        reducedMotion={reducedMotion}
      />

      {/* The path: back from the question, then across to each destination */}
      <Block
        position={[0, guide ? 0.04 : HIDDEN_Y, 0.9]}
        size={[0.4, 0.08, 3.6]}
        color={palette.yellow}
        highlighted={highlight.has('path')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.5, guide ? 0.04 : HIDDEN_Y, -0.9]}
        size={[7.4, 0.08, 0.4]}
        color={palette.yellow}
        highlighted={highlight.has('path')}
        reducedMotion={reducedMotion}
      />

      {DESTINATIONS.map((d) => (
        <Block
          key={`spur-${d.id}`}
          position={[d.x, guide ? 0.04 : HIDDEN_Y, -1.5]}
          size={[0.4, 0.08, 1.2]}
          color={palette.yellow}
          highlighted={highlight.has('path')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The destinations */}
      {DESTINATIONS.map((d) => (
        <Block
          key={`dest-${d.id}`}
          position={[d.x, guide ? 0.15 : HIDDEN_Y, BACK]}
          size={[2.4, 0.3, 1.6]}
          color={d.color}
          highlighted={highlight.has(d.id) || highlight.has('path')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Timing bars: the morning rush (the tills, for processes), and one at a time beside the slate block */}
      <Block
        position={[-6, timings ? 0.9 : HIDDEN_Y, 2]}
        size={[0.3, 1.8, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('timings')}
        reducedMotion={reducedMotion}
      />
      {DESTINATIONS.map((d) => (
        <Block
          key={`time-${d.id}`}
          position={[d.x + 1.5, timings ? d.seconds / 2 : HIDDEN_Y, BACK - 0.6]}
          size={[0.3, d.seconds, 0.3]}
          color={palette.yellow}
          highlighted={highlight.has('timings')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Workers on each destination: fewer and bigger for processes, many and tiny for asyncio */}
      {DESTINATIONS.flatMap((d) =>
        Array.from({ length: d.workers }, (_, i) => (
          <Block
            key={`worker-${d.id}-${i}`}
            position={[
              d.x - 0.9 + (i % 4) * 0.5,
              workers ? 0.3 + d.size / 2 : HIDDEN_Y,
              BACK - 0.4 + Math.floor(i / 4) * 0.6,
            ]}
            size={[d.size, d.size, d.size]}
            color={d.color}
            highlighted={highlight.has('workers') || highlight.has(d.id)}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* Bug markers */}
      {DESTINATIONS.flatMap((d) =>
        Array.from({ length: d.bugs }, (_, i) => (
          <Block
            key={`bug-${d.id}-${i}`}
            position={[d.x - 0.8 + i * 0.6, bugs ? 0.45 : HIDDEN_Y, BACK + 0.6]}
            size={[0.3, 0.3, 0.3]}
            color={palette.pink}
            highlighted={highlight.has('bugs')}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* Bridges: asyncio hands work to threads and to processes */}
      <Block
        position={[-1.25, links ? 0.9 : HIDDEN_Y, BACK]}
        size={[1.1, 0.12, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('links')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[2.25, links ? 0.9 : HIDDEN_Y, BACK]}
        size={[1.1, 0.12, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('links')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
