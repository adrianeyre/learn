import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './pipes-redirection.meta';

/**
 * The Command Line · Pipes & Redirection — a command is a purple box. A teal stdin pipe runs into it; a yellow
 * stdout pipe and a pink stderr pipe run out to the screen. Redirection reroutes the pipes into orange files,
 * `<` swaps the keyboard for a file, and pipes join two and then three commands in a row.
 */

const OUT_LANE = 0;
const ERR_LANE = 1.2;
const CMD_X = [-2.4, 0, 2.4] as const;
const CMD_HALF = 0.6;
const SCREEN_X = 4.7;
const FILE_X = 2.2;
const ERR_FILE_X = 0.2;
const HIDDEN = -1.2;

type Segment = readonly [number, number];

/** The pipes for each Step: which stdout segments, where stderr goes, how many commands. */
interface Layout {
  commands: number;
  stdout: readonly Segment[];
  stderr: Segment;
  file: 'none' | 'small' | 'tall';
  errorFile: boolean;
  inputFile: boolean;
}

const A_RIGHT = CMD_X[0] + CMD_HALF;
const TO_SCREEN: Segment = [A_RIGHT, SCREEN_X - 0.1];
const TO_FILE: Segment = [A_RIGHT, FILE_X - 0.5];

const BASE: Layout = {
  commands: 1,
  stdout: [TO_SCREEN],
  stderr: TO_SCREEN,
  file: 'none',
  errorFile: false,
  inputFile: false,
};

const LAYOUTS: Record<string, Layout> = {
  'save-with-redirect': { ...BASE, stdout: [TO_FILE], file: 'small' },
  append: { ...BASE, stdout: [TO_FILE], file: 'tall' },
  'errors-elsewhere': { ...BASE, stderr: [A_RIGHT, ERR_FILE_X - 0.4], errorFile: true },
  'both-together': { ...BASE, stdout: [TO_FILE], stderr: TO_FILE, file: 'small' },
  'input-from-file': { ...BASE, inputFile: true },
  pipes: {
    ...BASE,
    commands: 2,
    stdout: [
      [A_RIGHT, CMD_X[1] - CMD_HALF],
      [CMD_X[1] + CMD_HALF, SCREEN_X - 0.1],
    ],
  },
  'chain-answers': {
    ...BASE,
    commands: 3,
    stdout: [
      [A_RIGHT, CMD_X[1] - CMD_HALF],
      [CMD_X[1] + CMD_HALF, CMD_X[2] - CMD_HALF],
      [CMD_X[2] + CMD_HALF, SCREEN_X - 0.1],
    ],
  },
};

/** A pipe lying along the x axis from `from` to `to`, in one lane. */
function pipe(segment: Segment | undefined, lane: number): { position: Vec3; size: Vec3 } {
  if (!segment) return { position: [0, HIDDEN, lane], size: [0.5, 0.22, 0.22] };
  const [from, to] = segment;
  return { position: [(from + to) / 2, 0.45, lane], size: [Math.max(0.1, to - from), 0.22, 0.22] };
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const layout = LAYOUTS[stepId ?? ''] ?? BASE;
  const fileHeight = layout.file === 'tall' ? 1.5 : 0.8;
  const inPipe = layout.commands > 1;
  // The file reaches across into the stderr lane only when 2>&1 sends errors there too.
  const catchesErrors = layout.stderr === TO_FILE;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* Commands: one, two or three purple boxes in a row */}
      {CMD_X.map((x, i) => (
        <Block
          key={`cmd-${i}`}
          position={[x, i < layout.commands ? 0.55 : HIDDEN, i === 0 ? 0.6 : OUT_LANE]}
          size={i === 0 ? [1.2, 1.1, 2.4] : [1.2, 1.1, 1.2]}
          color={palette.violet}
          highlighted={highlight.has('commands') || (i === 0 && highlight.has('command'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* stdin: from the keyboard, or from a file with < */}
      <Block
        {...pipe([-4.5, CMD_X[0] - CMD_HALF], OUT_LANE)}
        color={palette.teal}
        highlighted={highlight.has('stdin')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-5, layout.inputFile ? HIDDEN : 0.12, OUT_LANE]}
        size={[0.9, 0.2, 1.4]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-5, layout.inputFile ? 0.45 : HIDDEN, OUT_LANE]}
        size={[0.9, 0.9, 1.1]}
        color={palette.orange}
        highlighted={highlight.has('input-file')}
        reducedMotion={reducedMotion}
      />

      {/* stdout: up to three yellow segments, joining commands to each other and to the screen or a file */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`out-${i}`}
          {...pipe(layout.stdout[i], OUT_LANE)}
          color={palette.yellow}
          highlighted={highlight.has('stdout') || (inPipe && highlight.has('pipe'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* stderr: a pink pipe in its own lane, to the screen, its own file, or the same file as stdout */}
      <Block
        {...pipe(layout.stderr, ERR_LANE)}
        color={palette.pink}
        highlighted={highlight.has('stderr')}
        reducedMotion={reducedMotion}
      />

      {/* The file that > and >> write to (tall once >> has added more) */}
      <Block
        position={[FILE_X, layout.file === 'none' ? HIDDEN : fileHeight / 2, catchesErrors ? 0.6 : OUT_LANE]}
        size={[1, fileHeight, catchesErrors ? 2.2 : 1]}
        color={palette.orange}
        highlighted={highlight.has('file')}
        reducedMotion={reducedMotion}
      />

      {/* errors.txt, for 2> */}
      <Block
        position={[ERR_FILE_X, layout.errorFile ? 0.35 : HIDDEN, ERR_LANE]}
        size={[0.8, 0.7, 0.8]}
        color={palette.orange}
        highlighted={highlight.has('error-file')}
        reducedMotion={reducedMotion}
      />

      {/* The screen */}
      <Block
        position={[SCREEN_X, 0.95, 0.6]}
        size={[0.2, 1.7, 3]}
        color="#2a2140"
        highlighted={highlight.has('screen')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
