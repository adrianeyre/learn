import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './stepping-through-with-pdb.meta';

/**
 * Debugging & Troubleshooting · Stepping Through with pdb — the café's use() function as a page of code lines
 * (violet slabs), a yellow cursor on the current line, a pink breakpoint marker, a bar for the variable `needed`
 * (teal while it's right, pink when it's wrong) and the call stack as a tower of frames on the right, with the
 * regression test's frame (orange) beside it. Each shot moves the cursor and the bar to where pdb would be paused.
 */

const HIDDEN_Y = -3;
const LINE_COUNT = 10; // def use, left = dict, for line, needed = qty, for ingredient, needed *=, if, raise, -=, return
const LINE_GAP = 0.42;
const TOP_Y = 4.4;
const CODE_X = -1.6;

type Needed = 2 | 36 | 500 | 9000;

interface Pause {
  cursor: number | null; // index of the current line
  breakpoint: number | null; // index of the line with a breakpoint
  needed: Needed | null;
  wrong: boolean; // needed is the wrong value
  crashed: boolean; // the exception is on top of the stack
  test: boolean; // a test frame is at the bottom of the stack
}

const NONE: Pause = { cursor: null, breakpoint: null, needed: null, wrong: false, crashed: false, test: false };

const PAUSES: Record<string, Pause> = {
  'pause-the-program': { ...NONE, cursor: 0 },
  'post-mortem': { ...NONE, cursor: 7, needed: 9000, wrong: true, crashed: true },
  'the-core-commands': { ...NONE, cursor: 3 },
  'step-into-a-function': { ...NONE, cursor: 6, needed: 500 },
  'breakpoint-in-your-code': { ...NONE, cursor: 5, breakpoint: 5, needed: 500, wrong: true },
  'conditional-breakpoints': { ...NONE, cursor: 6, breakpoint: 6, needed: 9000, wrong: true },
  'post-mortem-in-tests': { ...NONE, cursor: 6, needed: 36, test: true },
  'ide-debuggers': { ...NONE, cursor: 5, breakpoint: 5, needed: 36 },
};

const HEIGHTS: Record<Needed, number> = { 2: 0.15, 36: 0.4, 500: 1.4, 9000: 3.6 };

// The call stack, bottom to top.
const STACK = ['runpy', 'main', 'stock', 'use'] as const;
const STACK_COLORS: Record<(typeof STACK)[number], string> = {
  runpy: palette.slate,
  main: palette.violet,
  stock: palette.violet,
  use: palette.violet,
};

function lineY(index: number): number {
  return TOP_Y - index * LINE_GAP;
}

function lineWidth(index: number): number {
  // Deeper lines are indented, so they start further right and are a little shorter.
  const indent = [0, 1, 1, 2, 2, 3, 3, 4, 3, 1][index] ?? 0;
  return 3 - indent * 0.3;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const pause = (stepId !== null && PAUSES[stepId]) || NONE;
  const shown = stepId !== null;
  const neededHeight = pause.needed === null ? 0.1 : HEIGHTS[pause.needed];
  const stackUp = stepId === 'breakpoint-in-your-code'; // u has moved the view up to stock()

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The lines of use(), like a page of code, indented as the real lines are */}
      {Array.from({ length: LINE_COUNT }, (_, index) => {
        const width = lineWidth(index);
        return (
          <Block
            key={`line-${index}`}
            position={[CODE_X + (3 - width) / 2, lineY(index), 0]}
            size={[width, 0.26, 0.3]}
            color={palette.violet}
            highlighted={pause.cursor === index && highlight.has('cursor')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The cursor: the current line, which hasn't run yet */}
      <Block
        position={pause.cursor === null ? [CODE_X - 2, HIDDEN_Y, 0] : [CODE_X - 1.95, lineY(pause.cursor), 0]}
        size={[0.5, 0.22, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('cursor')}
        reducedMotion={reducedMotion}
      />

      {/* A breakpoint marker, in the margin */}
      <Block
        position={pause.breakpoint === null ? [CODE_X - 2.6, HIDDEN_Y, 0] : [CODE_X - 2.55, lineY(pause.breakpoint), 0]}
        size={[0.26, 0.26, 0.26]}
        color={palette.pink}
        highlighted={highlight.has('breakpoint')}
        reducedMotion={reducedMotion}
      />

      {/* The variable `needed` as a bar: teal when it's right, pink when it's wrong */}
      <Block
        position={[1.3, shown && pause.needed !== null ? neededHeight / 2 : HIDDEN_Y, 0]}
        size={[0.7, neededHeight, 0.7]}
        color={pause.wrong ? palette.pink : palette.teal}
        highlighted={highlight.has('needed')}
        reducedMotion={reducedMotion}
      />

      {/* The call stack, a tower of frames */}
      {STACK.map((frame, index) => (
        <Block
          key={frame}
          position={[3.6, shown ? 0.25 + index * 0.56 : HIDDEN_Y, 0]}
          size={[1.6, 0.48, 0.8]}
          color={STACK_COLORS[frame]}
          highlighted={highlight.has('stack') && (stackUp ? frame === 'stock' : frame === 'use')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The exception, on top of the stack after a crash */}
      <Block
        position={[3.6, pause.crashed ? 0.25 + STACK.length * 0.56 : HIDDEN_Y, 0]}
        size={[1.6, 0.48, 0.8]}
        color={palette.pink}
        highlighted={highlight.has('exception')}
        reducedMotion={reducedMotion}
      />

      {/* The regression test's frame, beside the stack when pytest --pdb calls use() */}
      <Block
        position={[5.1, pause.test ? 0.25 : HIDDEN_Y, 0]}
        size={[1.1, 0.48, 0.8]}
        color={palette.orange}
        highlighted={highlight.has('test-frame')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
