import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './what-is-functional-programming.meta';

/**
 * Functional Programming Concepts · What Is Functional Programming? — the same report built two ways. Left: a column
 * of orange instructions all writing to one slate board of shared state, with a yellow total bar that triples when
 * the report runs twice, and pink leaks to a log file and a price list. Right: teal values flowing along a conveyor
 * through three violet function boxes into a teal report, with a test light beside it and, at the end, three tall
 * violet pillars for the languages that go further.
 */

const ORDER = [
  'two-styles',
  'core-ideas',
  'easier-to-test',
  'build-the-practice-repo',
  'side-effects-in-the-report',
  'hidden-state-bites',
  'functional-in-python',
  'further-than-python',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const BOARD_X = -3.2;
const FUNCTION_X = [1.8, 3.4, 5.0];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shown = reached(stepId, 'two-styles');
  const leaks = reached(stepId, 'side-effects-in-the-report');
  const tripled = reached(stepId, 'hidden-state-bites');
  const testLight = reached(stepId, 'easier-to-test');
  const report = reached(stepId, 'functional-in-python');
  const languages = stepId === 'further-than-python';
  const totalHeight = tripled ? 2.4 : 0.8;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The line down the middle */}
      <Block position={[0, 0.03, 0]} size={[0.08, 0.06, 7]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* Imperative: five instructions, each writing to the shared board */}
      {Array.from({ length: 5 }, (_, i) => (
        <Block
          key={`instruction-${i}`}
          position={[-5.6, shown ? 0.2 : HIDDEN_Y, -2 + i * 0.9]}
          size={[1.2, 0.3, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('instructions')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[BOARD_X, shown ? 0.1 : HIDDEN_Y, 0]}
        size={[2.2, 0.2, 4.2]}
        color={palette.slate}
        highlighted={highlight.has('board')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[BOARD_X, shown ? 0.2 + totalHeight / 2 : HIDDEN_Y, 0]}
        size={[0.7, totalHeight, 0.7]}
        color={palette.yellow}
        highlighted={highlight.has('total')}
        reducedMotion={reducedMotion}
      />

      {/* Side effects leaking out of the board: a log file and a price list */}
      <Block
        position={[-1.6, leaks ? 0.15 : HIDDEN_Y, -1.6]}
        size={[0.9, 0.1, 0.12]}
        color={palette.pink}
        highlighted={highlight.has('leaks')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.8, leaks ? 0.4 : HIDDEN_Y, -1.6]}
        size={[0.6, 0.8, 0.6]}
        color={palette.yellow}
        highlighted={highlight.has('leaks')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.6, leaks ? 0.15 : HIDDEN_Y, 1.6]}
        size={[0.9, 0.1, 0.12]}
        color={palette.pink}
        highlighted={highlight.has('leaks')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.8, leaks ? 0.3 : HIDDEN_Y, 1.6]}
        size={[0.6, 0.6, 0.6]}
        color={palette.orange}
        highlighted={highlight.has('leaks')}
        reducedMotion={reducedMotion}
      />

      {/* The imperative report's own tests: a post with a teal light */}
      <Block
        position={[-5.6, stepId === 'build-the-practice-repo' ? 0.6 : HIDDEN_Y, 2.8]}
        size={[0.3, 1.2, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-5.6, stepId === 'build-the-practice-repo' ? 1.45 : HIDDEN_Y, 2.8]}
        size={[0.5, 0.4, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('old-tests')}
        reducedMotion={reducedMotion}
      />

      {/* Functional: a conveyor through three function boxes */}
      <Block
        position={[3.4, shown ? 0.08 : HIDDEN_Y, 0]}
        size={[6, 0.16, 1]}
        color={palette.slate}
        highlighted={highlight.has('conveyor')}
        reducedMotion={reducedMotion}
      />
      {FUNCTION_X.map((x) => (
        <Block
          key={`function-${x}`}
          position={[x, shown ? 0.6 : HIDDEN_Y, 0]}
          size={[0.9, 0.9, 0.9]}
          color={palette.violet}
          highlighted={highlight.has('functions') || highlight.has('conveyor')}
          reducedMotion={reducedMotion}
        />
      ))}
      {[0.9, 2.6, 4.2].map((x) => (
        <Block
          key={`value-${x}`}
          position={[x, shown ? 0.36 : HIDDEN_Y, 0]}
          size={[0.32, 0.32, 0.32]}
          color={palette.teal}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[6.1, report ? 0.5 : HIDDEN_Y, 0]}
        size={[0.5, 0.8, 0.9]}
        color={palette.teal}
        highlighted={highlight.has('report')}
        reducedMotion={reducedMotion}
      />

      {/* A test light beside the functional side */}
      <Block
        position={[3.4, testLight ? 0.6 : HIDDEN_Y, 1.9]}
        size={[0.3, 1.2, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[3.4, testLight ? 1.45 : HIDDEN_Y, 1.9]}
        size={[0.5, 0.4, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('test-light')}
        reducedMotion={reducedMotion}
      />

      {/* Languages that go further: three tall pillars */}
      {FUNCTION_X.map((x, i) => (
        <Block
          key={`language-${x}`}
          position={[x, languages ? 1.2 + i * 0.2 : HIDDEN_Y, -2.2]}
          size={[0.7, 2.4 + i * 0.4, 0.7]}
          color={palette.violet}
          highlighted={highlight.has('languages')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
