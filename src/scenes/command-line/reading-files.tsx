import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './reading-files.meta';

/**
 * The Command Line · Reading Files — a till log laid out as a row of slabs, one per line, oldest at the back.
 * A short menu rises whole (cat); a teal window frames one screen (less) and jumps to an ERROR line (search);
 * the first lines lift (head), the last lines lift (tail), and new lines arrive past the end (tail -f).
 */

const LINES = 20;
const SPACING = 0.5;
const NEW_LINES = 3;
const ERRORS = new Set([3, 10, 17]);
const HEAD = 3;
const TAIL = 3;

/** Where line `i` of the log lies along the row, oldest (0) at the back. */
function z(i: number): number {
  return -((LINES - 1) * SPACING) / 2 + i * SPACING;
}

/** The centre of the less window when it starts at line `top` and shows five lines. */
function windowAt(top: number): Vec3 {
  return [0, 0.35, z(top + 2)];
}

const WINDOW: Record<string, Vec3> = {
  'too-long-for-cat': windowAt(LINES - 5),
  'less-pager': windowAt(0),
  'search-in-less': windowAt(10),
  'choose-the-tool': windowAt(7),
};

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const shortFileUp = step === 'cat-whole-file' || step === 'choose-the-tool';
  const longFileShown = step !== 'cat-whole-file';
  const errorsShown = step === 'search-in-less' || step === 'choose-the-tool';
  const headUp = step === 'head-start' || step === 'choose-the-tool';
  const tailUp = step === 'tail-end' || step === 'tail-follow' || step === 'choose-the-tool';
  const following = step === 'tail-follow';
  const windowPos = WINDOW[step];

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The till log: one slab per line, oldest at the back */}
      {Array.from({ length: LINES }, (_, i) => {
        const isHead = headUp && i < HEAD;
        const isTail = tailUp && i >= LINES - TAIL;
        const isError = errorsShown && ERRORS.has(i);
        const lifted = isHead || isTail;
        const color = isHead ? palette.orange : isTail ? palette.violet : isError ? palette.pink : palette.slate;
        return (
          <Block
            key={i}
            position={[0, longFileShown ? (lifted ? 0.75 : 0.1) : -1, z(i)]}
            size={[2.4, 0.16, 0.4]}
            color={color}
            highlighted={
              (isHead && highlight.has('head')) ||
              (isTail && highlight.has('tail')) ||
              (isError && highlight.has('errors')) ||
              highlight.has('file')
            }
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* tail -f: new lines arriving past the end of the file */}
      {Array.from({ length: NEW_LINES }, (_, n) => (
        <Block
          key={`new-${n}`}
          position={[0, following ? 0.75 : -1, z(LINES + n)]}
          size={[2.4, 0.16, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('new-lines')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The less window (or, before less, what's left on the screen after cat) */}
      <Block
        position={windowPos ?? [0, -2, 0]}
        size={[2.9, 0.6, 5 * SPACING]}
        color={palette.teal}
        opacity={0.3}
        highlighted={highlight.has('window') || highlight.has('screen')}
        reducedMotion={reducedMotion}
      />

      {/* A short file, the drinks menu: seven lines that cat prints in one go */}
      {Array.from({ length: 7 }, (_, i) => (
        <Block
          key={`short-${i}`}
          position={[-3.6, shortFileUp ? 0.5 : -1, -1.5 + i * SPACING]}
          size={[1.8, 0.16, 0.4]}
          color={palette.violet}
          highlighted={highlight.has('short-file')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
