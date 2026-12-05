import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './history-and-investigation.meta';

/**
 * Git · History & Investigation — a row of eight commits from v1.0 to main.
 * log lights the row, diff bridges the two ends, blame links a menu line to
 * its commit, and bisect lifts the middle commit and colours the halves good
 * (teal) or bad (pink) until the first bad commit rises above the rest.
 */

const COUNT = 8;
const SPACING = 1.2;
/** Index of "Tidy the menu layout", the first bad commit. */
const FIRST_BAD = 3;
const MENU_LINES = 7;
/** The tea line is the second line of the menu. */
const TEA_LINE = 1;

function commitX(i: number): number {
  return (i - (COUNT - 1) / 2) * SPACING;
}

type Verdict = 'untested' | 'good' | 'bad' | 'out';

function verdict(stepId: string | null, i: number): Verdict {
  if (stepId === 'bisect-by-hand') {
    if (i === 0) return 'good';
    if (i === FIRST_BAD || i === COUNT - 1) return 'bad';
    return i > FIRST_BAD ? 'out' : 'untested';
  }
  if (stepId === 'bisect-run') return i < FIRST_BAD ? 'good' : 'bad';
  if (stepId === 'compare-with-diff' && i === 0) return 'good';
  return 'untested';
}

const VERDICT_COLOUR: Record<Verdict, string> = {
  untested: palette.slate,
  good: palette.teal,
  bad: palette.pink,
  out: palette.pink,
};

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const bisecting = stepId === 'bisect-by-hand' || stepId === 'bisect-run';
  const showMenu = stepId === 'blame';
  const showDiff = stepId === 'compare-with-diff';
  const showWarning = stepId === 'a-bug-report';

  return (
    <>
      <Lights />
      <Floor />
      {/* The line of history joining the commits */}
      <Block
        position={[0, 0.4, 0]}
        size={[(COUNT - 1) * SPACING, 0.08, 0.08]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      {Array.from({ length: COUNT }, (_, i) => {
        const v = verdict(stepId, i);
        const isFirstBad = i === FIRST_BAD;
        const isMain = i === COUNT - 1;
        const isTag = i === 0;
        let y = 0.4;
        if (bisecting && isFirstBad) y = stepId === 'bisect-run' ? 2 : 1.4;
        if (v === 'out') y = 0.25;
        const lit =
          highlight.has('commits') ||
          (isMain && highlight.has('main')) ||
          (isTag && highlight.has('v1-0')) ||
          (isFirstBad && (highlight.has('bad-commit') || highlight.has('midpoint')));
        return (
          <Block
            key={i}
            position={[commitX(i), y, 0]}
            size={[0.7, 0.7, 0.7]}
            color={VERDICT_COLOUR[v]}
            opacity={v === 'out' ? 0.35 : 1}
            highlighted={lit}
            reducedMotion={reducedMotion}
          />
        );
      })}
      {/* A tag flag on v1.0, the known-good commit */}
      <Block
        position={[commitX(0), 1.2, 0]}
        size={[0.08, 0.9, 0.08]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[commitX(0) + 0.25, 1.5, 0]}
        size={[0.45, 0.3, 0.06]}
        color={palette.teal}
        highlighted={highlight.has('v1-0')}
        reducedMotion={reducedMotion}
      />
      {/* The failing menu check, floating above main */}
      {showWarning ? (
        <Block
          position={[commitX(COUNT - 1), 1.6, 0]}
          size={[0.6, 0.6, 0.6]}
          color={palette.pink}
          highlighted={highlight.has('warning')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* git diff: a bridge from v1.0 to main */}
      {showDiff ? (
        <>
          <Block
            position={[0, 2, 0]}
            size={[(COUNT - 1) * SPACING, 0.15, 0.4]}
            color={palette.yellow}
            highlighted={highlight.has('diff')}
            reducedMotion={reducedMotion}
          />
          {[0, COUNT - 1].map((i) => (
            <Block
              key={`leg-${i}`}
              position={[commitX(i), 1.3, 0]}
              size={[0.15, 1.3, 0.15]}
              color={palette.yellow}
              highlighted={highlight.has('diff')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}
      {/* git blame: the menu file as a stack of lines, the tea line linked to its commit */}
      {showMenu ? (
        <>
          {Array.from({ length: MENU_LINES }, (_, line) => (
            <Block
              key={`line-${line}`}
              position={[commitX(FIRST_BAD) - 2.4, 2.4 - line * 0.32, 2]}
              size={[1.8, 0.24, 0.3]}
              color={line === TEA_LINE ? palette.orange : palette.yellow}
              highlighted={line === TEA_LINE && highlight.has('tea-line')}
              reducedMotion={reducedMotion}
            />
          ))}
          <Block
            position={[commitX(FIRST_BAD) - 0.9, 1.4, 1]}
            size={[1.5, 0.08, 0.08]}
            color={palette.orange}
            highlighted={highlight.has('tea-line')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
