import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './bugs-that-hide.meta';

/**
 * Debugging & Troubleshooting · Bugs That Hide — two computers, a laptop in London (left) and a server in UTC
 * (right). Each is a violet code block with a test-result block on top: teal for passed, pink for failed. Lifting a
 * computer shows its environment underneath: Python and packages (teal, the same on both) and the time zone (orange
 * for London, slate for UTC). A yellow clock block is the café's time zone passed in; a 10 by 10 grid of pennies in
 * front shows the discount that is one penny too big; a shared list of notes sits between the two tests.
 */

const HIDDEN_Y = -2;
const SIDE_X = 2.2;
const ENV_STEPS = new Set(['works-on-my-machine', 'time-zones', 'make-it-deterministic']);
const FIXED_STEPS = new Set(['control-time', 'make-it-deterministic']);

function Computer({
  x,
  zoneColor,
  passes,
  stepId,
  highlight,
  reducedMotion,
}: {
  x: number;
  zoneColor: string;
  passes: boolean;
  stepId: string | null;
  highlight: ReadonlySet<string>;
  reducedMotion: boolean;
}) {
  const shown = stepId !== null;
  const lifted = stepId !== null && ENV_STEPS.has(stepId);
  const base = lifted ? 1.1 : 0;
  const clockShown = stepId !== null && FIXED_STEPS.has(stepId);

  return (
    <>
      {/* The environment underneath: Python, packages, then the time zone */}
      <Block
        position={[x - 0.55, lifted ? 0.25 : HIDDEN_Y, 0]}
        size={[0.5, 0.5, 1]}
        color={palette.teal}
        highlighted={highlight.has('environment')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[x, lifted ? 0.25 : HIDDEN_Y, 0]}
        size={[0.5, 0.5, 1]}
        color={palette.teal}
        highlighted={highlight.has('environment')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[x + 0.55, lifted ? 0.25 : HIDDEN_Y, 0]}
        size={[0.5, 0.5, 1]}
        color={zoneColor}
        highlighted={highlight.has('environment') || highlight.has('zones')}
        reducedMotion={reducedMotion}
      />

      {/* The code: the same on both computers */}
      <Block
        position={[x, shown ? base + 0.45 : HIDDEN_Y, 0]}
        size={[1.7, 0.9, 1.1]}
        color={palette.violet}
        reducedMotion={reducedMotion}
      />

      {/* The café's time zone, passed in */}
      <Block
        position={[x + 0.65, clockShown ? base + 1.05 : HIDDEN_Y, 0.35]}
        size={[0.3, 0.3, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('clock')}
        reducedMotion={reducedMotion}
      />

      {/* The test result on top */}
      <Block
        position={[x, shown ? base + 1.15 : HIDDEN_Y, 0]}
        size={[1.2, 0.4, 0.8]}
        color={passes ? palette.teal : palette.pink}
        highlighted={highlight.has('results')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const fixed = stepId !== null && FIXED_STEPS.has(stepId);
  const penniesShown = stepId === 'floating-point';
  const notesShown = stepId === 'order-and-shared-state';

  return (
    <>
      <Lights />
      <Floor size={12} />

      <Computer
        x={-SIDE_X}
        zoneColor={palette.orange}
        passes
        stepId={stepId}
        highlight={highlight}
        reducedMotion={reducedMotion}
      />
      <Computer
        x={SIDE_X}
        zoneColor={palette.slate}
        passes={fixed}
        stepId={stepId}
        highlight={highlight}
        reducedMotion={reducedMotion}
      />

      {/* 100 pennies of discount where there should be 99: the last one is one too many */}
      {Array.from({ length: 100 }, (_, index) => {
        const extra = index === 99;
        return (
          <Block
            key={index}
            position={[
              (index % 10) * 0.2 - 0.9,
              penniesShown ? (extra ? 0.3 : 0.05) : HIDDEN_Y,
              2 + Math.floor(index / 10) * 0.2 - 0.9,
            ]}
            size={[0.16, 0.06, 0.16]}
            color={extra ? palette.pink : palette.yellow}
            highlighted={extra && highlight.has('penny')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The shared list of notes between the two tests, with the note that leaks */}
      <Block
        position={[0, notesShown ? 1.4 : HIDDEN_Y, 0]}
        size={[1.2, 0.2, 0.8]}
        color={palette.orange}
        highlighted={highlight.has('notes')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, notesShown ? 1.65 : HIDDEN_Y, 0]}
        size={[0.8, 0.12, 0.5]}
        color={palette.pink}
        highlighted={highlight.has('notes')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
