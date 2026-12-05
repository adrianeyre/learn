import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './environment-variables-path.meta';

/**
 * The Command Line · Environment Variables & PATH — a shell holds variables;
 * exported ones are copied into a program it starts, a settings file drops its
 * settings into the shell, a row of folder shelves (PATH) is searched from the
 * left, the café's bin folder joins the front of the row, and a config file
 * sets up every new shell the same way.
 */

const SHELL: Vec3 = [-2.2, 0.7, 0];
const PROGRAM: Vec3 = [2.2, 0.7, 0];
const BOX: Vec3 = [2.4, 1.4, 1.4];
const VAR = 0.4;
const SHELF_Z = -2.5;

/** x position of variable `i` inside a box centred on `cx`. */
function varX(cx: number, i: number): number {
  return cx - 0.825 + i * 0.55;
}

/** x position of shelf `i` in a row of `count` shelves. */
function shelfX(i: number, count: number): number {
  return (i - (count - 1) / 2) * 1.15;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const exportedCount =
    stepId === null || stepId === 'shell-variables' ? 0 : stepId === 'export-and-environment' ? 2 : 3;
  const showCopies = stepId === 'export-and-environment' || stepId === 'source-a-settings-file';
  const settingsFile = stepId === 'source-a-settings-file';
  const cafeBin = stepId === 'add-to-path' || stepId === 'make-it-permanent';
  const permanent = stepId === 'make-it-permanent';
  const searching = stepId === 'how-path-works' || stepId === 'which-and-type' || cafeBin;

  const shelves = cafeBin ? 6 : 5;
  const first = cafeBin ? 1 : 0; // index of the first system folder in the row
  // Where the search marker floats: the first shelf, then the match.
  const markerShelf = stepId === 'which-and-type' ? 1 : 0;

  return (
    <>
      <Lights />
      <Floor />

      {/* The shell, with its variables */}
      <Block
        position={SHELL}
        size={BOX}
        color={palette.violet}
        opacity={0.3}
        highlighted={highlight.has('shell')}
        reducedMotion={reducedMotion}
      />
      {Array.from({ length: 4 }, (_, i) => {
        const exported = i < exportedCount;
        return (
          <Block
            key={`var-${i}`}
            position={[varX(SHELL[0], i), 0.2 + VAR / 2, 0]}
            size={[VAR, VAR, VAR]}
            color={exported ? palette.orange : palette.yellow}
            highlighted={(exported && highlight.has('exported')) || (!exported && highlight.has('shell-vars'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* A settings file dropping its settings into the shell */}
      {settingsFile ? (
        <Block
          position={[SHELL[0], 2.1, 0]}
          size={[2, 0.2, 1]}
          color={palette.pink}
          highlighted={highlight.has('settings-file')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* A program the shell starts, or (once permanent) a second, new shell */}
      <Block
        position={PROGRAM}
        size={BOX}
        color={permanent ? palette.violet : palette.teal}
        opacity={0.3}
        highlighted={highlight.has('program') || highlight.has('new-shell')}
        reducedMotion={reducedMotion}
      />
      {showCopies
        ? Array.from({ length: exportedCount }, (_, i) => (
            <Block
              key={`copy-${i}`}
              position={[varX(PROGRAM[0], i), 0.2 + VAR / 2, 0]}
              size={[VAR, VAR, VAR]}
              color={palette.orange}
              highlighted={highlight.has('exported')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* The folders in PATH, searched from the left */}
      {Array.from({ length: shelves }, (_, i) => {
        const isCafe = cafeBin && i === 0;
        const isMatch = !cafeBin && i === 1;
        return (
          <Block
            key={`shelf-${i - first}`}
            position={[shelfX(i, shelves), 0.6, SHELF_Z]}
            size={[0.9, 1.2, 0.6]}
            color={isCafe ? palette.teal : palette.slate}
            highlighted={
              (isCafe && highlight.has('cafe-bin')) ||
              (isMatch && highlight.has('match')) ||
              (!isCafe && highlight.has('folders'))
            }
            reducedMotion={reducedMotion}
          />
        );
      })}
      {searching ? (
        <Block
          position={[shelfX(markerShelf, shelves), 1.6, SHELF_Z]}
          size={[0.3, 0.3, 0.3]}
          color={palette.yellow}
          highlighted={highlight.has('search') || highlight.has('match') || highlight.has('cafe-bin')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The config file every new shell runs at start-up */}
      {permanent ? (
        <Block
          position={[0, 0.25, 1.8]}
          size={[1.2, 0.5, 0.8]}
          color={palette.yellow}
          highlighted={highlight.has('bashrc')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
