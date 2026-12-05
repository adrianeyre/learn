import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './exit-codes-failing-safely.meta';

/**
 * Bash Scripting · Exit Codes & Failing Safely — the café's menu backup as a stack of line slabs. Exit-code
 * tokens show the lie; tar's errors and the false message land in separate stderr and stdout trays; the safety
 * line stops the script at tar but leaves the work folder behind; an unset $1 and a two-block pipe show -u and
 * pipefail; an if gate shows a failure -e lets through; and mktemp plus a trap line clean up while a backup lands
 * on the shelf.
 */

const X = -2;
const LINE: Vec3 = [2, 0.24, 1];
const GAP = 0.34;
/** The hasty script's lines, from the top: mkdir, cp, tar, rm -rf, echo. */
const LINES = 5;
const TAR = 2;
const STDOUT_X = 1.2;
const STDERR_X = 2.9;
const TRAY_Z = 1.2;
const SHELF_X = 2;
const SHELF_Z = -1.4;

const ORDER = ['exit-codes', 'errors-to-stderr', 'set-e', 'set-u-and-pipefail', 'what-e-misses', 'mktemp-and-trap'];

/** y of line `i` (0 is the top line), with room above for the safety and trap lines. */
function lineY(i: number): number {
  return 0.3 + (LINES - 1 - i) * GAP;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : ORDER.indexOf(stepId);
  const hasSafety = at >= 2;
  const stopsAtTar = stepId === 'set-e';
  const safe = stepId === 'mktemp-and-trap';
  const tarFails = at >= 0 && at <= 2;
  const top = lineY(0);

  return (
    <>
      <Lights />
      <Floor />

      {/* The script's lines */}
      {Array.from({ length: LINES }, (_, i) => {
        const pink = tarFails && i === TAR;
        const notRun = stopsAtTar && i > TAR;
        return (
          <Block
            key={`line-${i}`}
            position={[X, lineY(i), 0]}
            size={LINE}
            color={pink ? palette.pink : palette.slate}
            opacity={notRun ? 0.25 : 1}
            highlighted={pink && highlight.has('stop')}
            reducedMotion={reducedMotion}
          />
        );
      })}
      {hasSafety ? (
        <Block
          position={[X, top + GAP * (safe ? 2 : 1), 0]}
          size={LINE}
          color={palette.violet}
          highlighted={highlight.has('safety')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Exit codes: one token per line, and the script's own at the bottom */}
      {stepId === 'exit-codes'
        ? Array.from({ length: LINES }, (_, i) => (
            <Block
              key={`code-${i}`}
              position={[X + 1.4, lineY(i), 0]}
              size={[0.26, 0.26, 0.26]}
              color={i === TAR ? palette.pink : palette.teal}
              highlighted={highlight.has('exit-codes')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {at >= 0 ? (
        <Block
          position={[X, 0.2, 1.2]}
          size={[0.4, 0.4, 0.4]}
          color={stopsAtTar || stepId === 'set-u-and-pipefail' ? palette.pink : palette.teal}
          highlighted={highlight.has('script-exit') || (stopsAtTar && highlight.has('stop'))}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The two output trays: stdout (teal) and stderr (pink) */}
      <Block
        position={[STDOUT_X, 0.08, TRAY_Z]}
        size={[1.3, 0.16, 1]}
        color={palette.teal}
        opacity={0.6}
        highlighted={highlight.has('stdout')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[STDERR_X, 0.08, TRAY_Z]}
        size={[1.3, 0.16, 1]}
        color={palette.pink}
        opacity={0.6}
        highlighted={highlight.has('stderr')}
        reducedMotion={reducedMotion}
      />
      {stepId === 'errors-to-stderr' ? (
        <>
          {[0, 1].map((i) => (
            <Block
              key={`err-${i}`}
              position={[STDERR_X - 0.3 + i * 0.6, 0.32, TRAY_Z]}
              size={[0.4, 0.3, 0.6]}
              color={palette.pink}
              highlighted={highlight.has('stderr')}
              reducedMotion={reducedMotion}
            />
          ))}
          <Block
            position={[STDOUT_X, 0.32, TRAY_Z]}
            size={[0.6, 0.3, 0.6]}
            color={palette.teal}
            highlighted={highlight.has('stdout')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {safe ? (
        <Block
          position={[STDERR_X, 0.32, TRAY_Z]}
          size={[0.5, 0.3, 0.6]}
          color={palette.pink}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* set -u: an empty $1; pipefail: cat (failed) piped into wc */}
      {stepId === 'set-u-and-pipefail' ? (
        <>
          <Block
            position={[X + 1.4, lineY(1), 0]}
            size={[0.32, 0.32, 0.32]}
            color={palette.slate}
            opacity={0.25}
            highlighted={highlight.has('unset')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[X - 0.5, 0.2, 2.2]}
            size={[0.6, 0.4, 0.4]}
            color={palette.pink}
            highlighted={highlight.has('pipe')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[X, 0.2, 2.2]}
            size={[0.4, 0.08, 0.08]}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[X + 0.5, 0.2, 2.2]}
            size={[0.6, 0.4, 0.4]}
            color={palette.teal}
            highlighted={highlight.has('pipe')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* What -e misses: a failure inside an if gate, and the script carries on */}
      {stepId === 'what-e-misses' ? (
        <>
          <Block
            position={[X, lineY(1), 0.8]}
            size={[1.4, 0.5, 0.12]}
            color={palette.yellow}
            opacity={0.7}
            highlighted={highlight.has('missed')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[X, lineY(1), 0.6]}
            size={[0.3, 0.3, 0.3]}
            color={palette.pink}
            highlighted={highlight.has('missed')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* The work folder in /tmp: left behind by set -e, private and swept away by the trap */}
      {stopsAtTar ? (
        <Block
          position={[SHELF_X - 0.6, 0.35, SHELF_Z]}
          size={[0.8, 0.7, 0.8]}
          color={palette.orange}
          highlighted={highlight.has('leftover')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {safe ? (
        <>
          <Block
            position={[SHELF_X - 0.6, 0.35, SHELF_Z]}
            size={[0.8, 0.7, 0.8]}
            color={palette.teal}
            opacity={0.3}
            highlighted={highlight.has('work')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[X, top + GAP, 0]}
            size={LINE}
            color={palette.yellow}
            highlighted={highlight.has('trap')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[SHELF_X + 0.9, 0.42, SHELF_Z]}
            size={[0.5, 0.5, 0.5]}
            color={palette.teal}
            highlighted={highlight.has('backup')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* The backups shelf */}
      <Block
        position={[SHELF_X + 0.9, 0.08, SHELF_Z]}
        size={[1.6, 0.16, 1]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
