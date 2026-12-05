import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './your-first-shell-script.meta';

/**
 * The Command Line · Your First Shell Script — the café's backup script as a
 * stack of line slabs. Failing lines turn pink while the backups shelf stays
 * empty; a shebang and an execute key arrive; variables (and an empty typo)
 * sit beside their lines; exit-code tokens show the lie; the safety line makes
 * the script stop at the first failure; arguments, an if gate and a loop that
 * fills the backups shelf finish it.
 */

const X = -2;
const LINE: Vec3 = [2, 0.24, 1];
const GAP = 0.34;
/** The café's six original lines, from the top: comment, SOURCE, DEST, mkdir, cp, echo. */
const LINES = 6;
const MKDIR = 3;
const CP = 4;
const BACKUPS_X = 2.4;

const ORDER = [
  'what-a-script-is',
  'shebang-and-chmod',
  'variables-in-scripts',
  'exit-codes',
  'set-euo-pipefail',
  'arguments',
  'if-and-test',
  'for-loops',
];

/** y of original line `i` (0 is the top line), with room above for the shebang and safety lines. */
function lineY(i: number): number {
  return 0.3 + (LINES - 1 - i) * GAP;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : ORDER.indexOf(stepId);
  const hasShebang = at >= 1;
  const hasSafety = at >= 4;
  const fixed = at >= 5;
  const failing = (i: number) => !fixed && (i === MKDIR || (i === CP && at !== 4));
  const stoppedAfterMkdir = stepId === 'set-euo-pipefail';
  const top = lineY(0);

  return (
    <>
      <Lights />
      <Floor />

      {/* The script's lines */}
      {Array.from({ length: LINES }, (_, i) => {
        const pink = failing(i);
        const notRun = stoppedAfterMkdir && i > MKDIR;
        return (
          <Block
            key={`line-${i}`}
            position={[X, lineY(i), 0]}
            size={LINE}
            color={pink ? palette.pink : palette.slate}
            opacity={notRun ? 0.25 : 1}
            highlighted={
              (pink && highlight.has('failing')) || (stoppedAfterMkdir && i === MKDIR && highlight.has('stop'))
            }
            reducedMotion={reducedMotion}
          />
        );
      })}
      {hasShebang ? (
        <Block
          position={[X, top + GAP * (hasSafety ? 2 : 1), 0]}
          size={LINE}
          color={palette.yellow}
          highlighted={highlight.has('shebang')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {hasSafety ? (
        <Block
          position={[X, top + GAP, 0]}
          size={LINE}
          color={palette.violet}
          highlighted={highlight.has('safety')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* chmod +x: the execute permission */}
      {stepId === 'shebang-and-chmod' ? (
        <Block
          position={[X - 1.5, top + GAP, 0]}
          size={[0.45, 0.45, 0.45]}
          color={palette.teal}
          highlighted={highlight.has('execute')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Variables beside their lines, and the empty typo */}
      {stepId === 'variables-in-scripts' ? (
        <>
          {[1, 2].map((i) => (
            <Block
              key={`var-${i}`}
              position={[X + 1.4, lineY(i), 0]}
              size={[0.3, 0.3, 0.3]}
              color={palette.orange}
              highlighted={highlight.has('variables')}
              reducedMotion={reducedMotion}
            />
          ))}
          <Block
            position={[X + 1.4, lineY(CP), 0]}
            size={[0.3, 0.3, 0.3]}
            color={palette.slate}
            opacity={0.25}
            highlighted={highlight.has('typo')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* Exit codes: one token per line, and the script's own at the bottom */}
      {stepId === 'exit-codes' ? (
        <>
          {Array.from({ length: LINES }, (_, i) => (
            <Block
              key={`code-${i}`}
              position={[X + 1.4, lineY(i), 0]}
              size={[0.26, 0.26, 0.26]}
              color={failing(i) ? palette.pink : palette.teal}
              highlighted={highlight.has('exit-codes')}
              reducedMotion={reducedMotion}
            />
          ))}
          <Block
            position={[X, 0.2, 1.2]}
            size={[0.4, 0.4, 0.4]}
            color={palette.teal}
            highlighted={highlight.has('script-exit')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {stoppedAfterMkdir ? (
        <Block
          position={[X, 0.2, 1.2]}
          size={[0.4, 0.4, 0.4]}
          color={palette.pink}
          highlighted={highlight.has('stop')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Arguments arriving at the top of the script */}
      {stepId === 'arguments'
        ? [0, 1, 2].map((i) => (
            <Block
              key={`arg-${i}`}
              position={[X + 1.6 + i * 0.5, top + GAP * 2, 0]}
              size={[0.35, 0.35, 0.35]}
              color={palette.orange}
              highlighted={highlight.has('args')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* The if check: a gate, with the exit 1 path off to the side */}
      {stepId === 'if-and-test' ? (
        <>
          <Block
            position={[X, 0.45, 1.3]}
            size={[1.4, 0.9, 0.2]}
            color={palette.yellow}
            highlighted={highlight.has('check')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[X - 1.6, 0.2, 1.3]}
            size={[0.4, 0.4, 0.4]}
            color={palette.pink}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* The backups shelf, filled one file per turn of the loop */}
      <Block
        position={[BACKUPS_X, 0.1, 0]}
        size={[2.8, 0.2, 1.2]}
        color={palette.slate}
        highlighted={highlight.has('backups') && stepId === 'what-a-script-is'}
        reducedMotion={reducedMotion}
      />
      {stepId === 'for-loops'
        ? Array.from({ length: 7 }, (_, i) => (
            <Block
              key={`file-${i}`}
              position={[BACKUPS_X - 1.08 + i * 0.36, 0.38, 0]}
              size={[0.28, 0.36, 0.5]}
              color={palette.teal}
              highlighted={highlight.has('loop') || highlight.has('backups')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
