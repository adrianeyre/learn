import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './arguments-options.meta';

/**
 * Bash Scripting · Arguments & Options — a violet script box with a row of
 * argument blocks in front of it. The arguments line up (one wide "flat white");
 * the yellow command word is shifted away and the rest go to one of four small
 * scripts; violet options pass into the script, leaving a teal FILE; a usage card
 * and 0/1/2 exit-code tokens appear; a pipe and a file feed a data block that is
 * copied to four functions.
 */

const SCRIPT_X = 2.2;
const ROW_Y = 0.3;
const ROW_Z = 0;

interface Word {
  x: number;
  width: number;
  color: string;
  id: string;
}

/** The row of words in front of the script, for each shot. */
function wordsFor(stepId: string | null): Word[] {
  switch (stepId) {
    case 'positional-arguments':
      return [
        { id: 'a1', x: -3, width: 0.5, color: palette.orange },
        { id: 'a2', x: -2.05, width: 1.1, color: palette.orange },
        { id: 'a3', x: -1.1, width: 0.5, color: palette.orange },
      ];
    case 'shift-and-cafe':
      return [
        { id: 'a2', x: -2.05, width: 1.1, color: palette.orange },
        { id: 'a3', x: -1.1, width: 0.5, color: palette.orange },
      ];
    case 'getopts':
      return [
        { id: 'q', x: -3.4, width: 0.4, color: palette.violet },
        { id: 'd', x: -2.7, width: 0.4, color: palette.violet },
        { id: 'dv', x: -2.05, width: 0.8, color: palette.violet },
        { id: 'file', x: -1, width: 0.8, color: palette.teal },
      ];
    case 'usage-and-exit-codes':
    case 'file-or-stdin':
      return [];
    default:
      return [
        { id: 'a1', x: -3, width: 0.5, color: palette.slate },
        { id: 'a2', x: -2.05, width: 1.1, color: palette.slate },
        { id: 'a3', x: -1.1, width: 0.5, color: palette.slate },
      ];
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const words = wordsFor(stepId);
  const isOption = (id: string) => id === 'q' || id === 'd' || id === 'dv';

  return (
    <>
      <Lights />
      <Floor />

      {/* The script */}
      <Block
        position={[SCRIPT_X, 0.8, 0]}
        size={[1.4, 1.6, 1.2]}
        color={palette.violet}
        reducedMotion={reducedMotion}
      />

      {/* The words on the command line */}
      {words.map((w) => (
        <Block
          key={w.id}
          position={[w.x, ROW_Y, ROW_Z]}
          size={[w.width, 0.4, 0.5]}
          color={w.color}
          highlighted={
            (highlight.has('args') && w.color === palette.orange) ||
            (highlight.has('options') && isOption(w.id)) ||
            (highlight.has('file') && w.id === 'file')
          }
          reducedMotion={reducedMotion}
        />
      ))}

      {/* shift: the command word drops out, and four scripts wait behind cafe.sh */}
      {stepId === 'shift-and-cafe' ? (
        <>
          <Block
            position={[-3, 0.15, 1.3]}
            size={[0.5, 0.3, 0.5]}
            color={palette.yellow}
            highlighted={highlight.has('command-word')}
            reducedMotion={reducedMotion}
          />
          {[0, 1, 2, 3].map((i) => (
            <Block
              key={`script-${i}`}
              position={[SCRIPT_X - 1.05 + i * 0.7, 0.3, -1.4]}
              size={[0.5, 0.6, 0.5]}
              color={i === 2 ? palette.violet : palette.slate}
              highlighted={i === 2 && highlight.has('scripts')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}

      {/* getopts: the options it has read, waiting inside the script's doorway */}
      {stepId === 'getopts' ? (
        <Block
          position={[SCRIPT_X - 1, 0.3, 0]}
          size={[0.3, 0.6, 0.9]}
          color={palette.yellow}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Usage text and the three exit codes */}
      {stepId === 'usage-and-exit-codes' ? (
        <>
          <Block
            position={[0.2, 0.9, 0]}
            size={[1, 1.8, 0.15]}
            color={palette.slate}
            highlighted={highlight.has('usage')}
            reducedMotion={reducedMotion}
          />
          {[palette.teal, palette.orange, palette.pink].map((color, i) => (
            <Block
              key={`code-${i}`}
              position={[-0.6 + i * 0.8, 0.2, 1.4]}
              size={[0.4, 0.4, 0.4]}
              color={color}
              highlighted={highlight.has('codes')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}

      {/* A file and a pipe feeding the script; the data read once, copied to four functions */}
      {stepId === 'file-or-stdin' ? (
        <>
          <Block
            position={[-1.5, 1.2, -1]}
            size={[4.2, 0.25, 0.25]}
            color={palette.slate}
            highlighted={highlight.has('stdin')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[-1.5, 0.35, 0.6]}
            size={[0.6, 0.7, 0.15]}
            color={palette.teal}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[SCRIPT_X, 1.95, 0]}
            size={[0.6, 0.3, 0.6]}
            color={palette.teal}
            highlighted={highlight.has('data')}
            reducedMotion={reducedMotion}
          />
          {[0, 1, 2, 3].map((i) => (
            <Block
              key={`copy-${i}`}
              position={[SCRIPT_X + 1.2, 0.25 + i * 0.4, 0]}
              size={[0.3, 0.25, 0.3]}
              color={palette.teal}
              highlighted={highlight.has('data')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
