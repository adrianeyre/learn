import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './from-commands-to-scripts.meta';

/**
 * Bash Scripting · From Commands to Scripts: Sam's note of three end-of-day commands on the left, copied once for
 * each evening; a script stack in the middle that gains a shebang, an execute key and comments, then takes the three
 * commands; and on the right, a row of PATH folders holding Bash 5 and the old Bash 3.2, with an env marker that
 * stops at the first bash it finds.
 */

const NOTE_X = -3;
const SCRIPT_X = 0;
const LINE: Vec3 = [1.8, 0.22, 0.9];
const GAP = 0.3;
const COMMANDS = 3;
/** The PATH folders, left to right: Homebrew's folder first, /bin last. */
const FIRST_FOLDER = 1.8;
const LAST_FOLDER = 4;
const FOLDERS = [FIRST_FOLDER, 2.9, LAST_FOLDER];

const ORDER = ['why-script', 'recap', 'which-bash', 'why-env', 'comments', 'first-script'];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : ORDER.indexOf(stepId);
  const hasScript = at >= 1;
  const hasBashes = at >= 2;
  const hasPath = at >= 3;
  const hasComments = at >= 4;
  const filled = at >= 5;

  // Script lines from the bottom: three commands, two comments, then the shebang on top.
  const scriptY = (fromBottom: number) => 0.25 + fromBottom * GAP;

  return (
    <>
      <Lights />
      <Floor />

      {/* Sam's note: the three commands, typed by hand. Faded once they've moved into the script. */}
      {Array.from({ length: COMMANDS }, (_, i) => (
        <Block
          key={`note-${i}`}
          position={[NOTE_X, scriptY(COMMANDS - 1 - i), 0]}
          size={LINE}
          color={palette.orange}
          opacity={filled ? 0.25 : 1}
          highlighted={highlight.has('commands')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The same commands again, every evening */}
      {at <= 0
        ? [1, 2].map((copy) =>
            Array.from({ length: COMMANDS }, (_, i) => (
              <Block
                key={`copy-${copy}-${i}`}
                position={[NOTE_X - copy * 0.25, scriptY(COMMANDS - 1 - i) + copy * 0.05, -copy * 0.9]}
                size={LINE}
                color={palette.orange}
                opacity={0.45 - copy * 0.1}
                reducedMotion={reducedMotion}
              />
            )),
          )
        : null}

      {/* The script file */}
      {hasScript ? (
        <>
          {Array.from({ length: COMMANDS }, (_, i) => (
            <Block
              key={`cmd-${i}`}
              position={[SCRIPT_X, scriptY(i), 0]}
              size={LINE}
              color={filled ? palette.orange : palette.slate}
              opacity={filled ? 1 : 0.3}
              highlighted={filled && highlight.has('script')}
              reducedMotion={reducedMotion}
            />
          ))}
          {hasComments
            ? [3, 4].map((row) => (
                <Block
                  key={`comment-${row}`}
                  position={[SCRIPT_X, scriptY(row), 0]}
                  size={LINE}
                  color={palette.violet}
                  highlighted={highlight.has('comments') || (filled && highlight.has('script'))}
                  reducedMotion={reducedMotion}
                />
              ))
            : null}
          <Block
            position={[SCRIPT_X, scriptY(hasComments ? 5 : 3), 0]}
            size={LINE}
            color={palette.yellow}
            highlighted={highlight.has('shebang') || (filled && highlight.has('script'))}
            reducedMotion={reducedMotion}
          />
          {stepId === 'recap' ? (
            <Block
              position={[SCRIPT_X - 1.3, scriptY(3), 0]}
              size={[0.4, 0.4, 0.4]}
              color={palette.teal}
              highlighted={highlight.has('execute')}
              reducedMotion={reducedMotion}
            />
          ) : null}
        </>
      ) : null}

      {/* The report it prints */}
      {filled ? (
        <Block
          position={[SCRIPT_X, 0.2, 1.3]}
          size={[1.4, 0.4, 0.4]}
          color={palette.teal}
          highlighted={highlight.has('output')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The PATH folders, searched from the left */}
      {hasPath
        ? FOLDERS.map((x, i) => (
            <Block
              key={`folder-${i}`}
              position={[x, 0.08, 0]}
              size={[0.9, 0.16, 1]}
              color={palette.slate}
              opacity={0.6}
              highlighted={highlight.has('path')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* Bash 5 (tall, teal) and the old Bash 3.2 (short, grey) */}
      {hasBashes ? (
        <>
          <Block
            position={[hasPath ? FIRST_FOLDER : 2.2, 0.75, 0]}
            size={[0.5, 1.2, 0.5]}
            color={palette.teal}
            highlighted={highlight.has('bash5') || (stepId === 'why-env' && highlight.has('env'))}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[hasPath ? LAST_FOLDER : 3.2, 0.45, 0]}
            size={[0.5, 0.6, 0.5]}
            color={palette.slate}
            opacity={stepId === 'why-env' ? 0.4 : 1}
            highlighted={highlight.has('bash32')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* env: a marker that stops over the first folder holding a bash */}
      {stepId === 'why-env' ? (
        <Block
          position={[FIRST_FOLDER, 1.7, 0]}
          size={[0.35, 0.35, 0.35]}
          color={palette.yellow}
          highlighted={highlight.has('env')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
