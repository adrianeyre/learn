import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './finding-the-commit-with-git-bisect.meta';

/**
 * Debugging & Troubleshooting · Finding the Commit with git bisect — the 31 commits from v1.0 (index 0) to
 * lesson-7-start (index 30) in a line, oldest on the left. Untested commits are slate, good ones teal and bad ones
 * pink. bisect tests 15 (9a33c8c, good), 22 (adc277c, bad), 18 (9702ca9, bad), 17 (849f275, bad) and 16 (a298b5b,
 * good), so 17 is the first bad commit and rises out of the line. A small yellow block is the check script.
 */

const COUNT = 31;
const LAST = COUNT - 1;
const SPACING = 0.36;
const CULPRIT = 17;
const FIRST_TEST = 15;
const HIDDEN_Y = -2;
const SIZE = 0.28;

type State = 'unknown' | 'good' | 'bad';

const COLORS: Record<State, string> = {
  unknown: palette.slate,
  good: palette.teal,
  bad: palette.pink,
};

function commitX(index: number): number {
  return (index - LAST / 2) * SPACING;
}

/** What is known about commit `index` at each shot of the clip. */
function stateAt(stepId: string | null, index: number): State {
  if (stepId === null) return 'unknown';
  if (stepId === 'it-used-to-work') return index === 0 ? 'good' : index === LAST ? 'bad' : 'unknown';
  if (stepId === 'halving' || stepId === 'a-check-script') {
    return index <= FIRST_TEST ? 'good' : index === LAST ? 'bad' : 'unknown';
  }
  // The whole test suite passes everywhere, so everything but the bad end is marked good.
  if (stepId === 'choose-the-check') return index === LAST ? 'bad' : 'good';
  return index < CULPRIT ? 'good' : 'bad';
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const found = stepId === 'bisect-run' || stepId === 'read-the-commit' || stepId === 'when-to-bisect';
  const checkShown = stepId === 'a-check-script';

  return (
    <>
      <Lights />
      <Floor size={14} />

      {Array.from({ length: COUNT }, (_, index) => {
        const isCulprit = found && index === CULPRIT;
        const isWrong = stepId === 'choose-the-check' && index === LAST;
        const highlighted =
          (isCulprit && highlight.has('culprit')) ||
          (isWrong && highlight.has('wrong')) ||
          (highlight.has('ends') && (index === 0 || index === LAST)) ||
          (highlight.has('test-1') && index === FIRST_TEST) ||
          (highlight.has('check') && index === FIRST_TEST);
        const raised = isCulprit || isWrong;
        return (
          <Block
            key={index}
            position={[commitX(index), raised ? 0.75 : SIZE / 2, 0]}
            size={raised ? [SIZE * 1.3, SIZE * 1.3, SIZE * 1.3] : [SIZE, SIZE, SIZE]}
            color={isCulprit ? palette.yellow : COLORS[stateAt(stepId, index)]}
            highlighted={highlighted}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The check script, hovering over the commit it is testing */}
      <Block
        position={[commitX(FIRST_TEST), checkShown ? 0.9 : HIDDEN_Y, 0]}
        size={[0.5, 0.18, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('check')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
