import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './injection.meta';

/**
 * Secure Coding · Injection — a SQL command as a row of blocks, with two quote posts holding the search word. The
 * attacker's long search words run past the closing quote into the command and the accounts table leaks. Then the
 * posts sink, a see-through parameter box closes round the words, a test robot checks it, and the leak stops. A
 * second row shows a subprocess argument list with the word in its own box.
 */

const ORDER = [
  'code-and-data',
  'exploit-the-search',
  'parameterised-queries',
  'test-then-fix',
  'replay-the-attack',
  'shell-command-injection',
  'injection-everywhere',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const ROW_Z = 0;
const SHELL_Z = -2.6;

/** The SQL command's code blocks: SELECT … FROM menu WHERE available = 1 AND name LIKE */
const CODE: readonly { x: number; w: number }[] = [
  { x: -4.2, w: 1.1 },
  { x: -3, w: 1.1 },
  { x: -1.8, w: 1.1 },
];

/** The subprocess argument list: grep, -c, --, (the word), orders.log */
const ARGS: readonly { id: string; x: number; w: number; color: string }[] = [
  { id: 'grep', x: -3.6, w: 1, color: palette.violet },
  { id: 'c', x: -2.5, w: 0.6, color: palette.violet },
  { id: 'dashes', x: -1.7, w: 0.6, color: palette.orange },
  { id: 'orders-log', x: 2.2, w: 1.4, color: palette.violet },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const attacked = reached(stepId, 'exploit-the-search');
  const boxed = reached(stepId, 'parameterised-queries');
  const tested = reached(stepId, 'test-then-fix');
  const leaking = attacked && !boxed;
  const shell = reached(stepId, 'shell-command-injection');

  const attack: Vec3 = !attacked ? [-6, HIDDEN_Y, ROW_Z] : boxed ? [0, 0.35, ROW_Z] : [1.2, 0.35, ROW_Z];
  const attackSize: Vec3 = boxed ? [1.3, 0.3, 0.3] : [3, 0.3, 0.3];
  const quoteY = boxed ? HIDDEN_Y : 0.6;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The SQL command: code the developer wrote */}
      {CODE.map((block) => (
        <Block
          key={`code-${block.x}`}
          position={[block.x, 0.25, ROW_Z]}
          size={[block.w, 0.5, 0.6]}
          color={palette.violet}
          highlighted={highlight.has('code')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The end of the command after the closing quote */}
      <Block
        position={[1.6, 0.25, ROW_Z]}
        size={[0.6, 0.5, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('code')}
        reducedMotion={reducedMotion}
      />

      {/* The quote posts either side of the data */}
      <Block
        position={[-0.95, quoteY, ROW_Z]}
        size={[0.14, 1.2, 0.7]}
        color={palette.orange}
        highlighted={highlight.has('open-quote')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.95, quoteY, ROW_Z]}
        size={[0.14, 1.2, 0.7]}
        color={palette.orange}
        highlighted={highlight.has('close-quote')}
        reducedMotion={reducedMotion}
      />

      {/* The honest search word, latte */}
      <Block
        position={attacked ? [0, HIDDEN_Y, ROW_Z] : [0, 0.25, ROW_Z]}
        size={[0.6, 0.4, 0.4]}
        color={palette.teal}
        highlighted={highlight.has('data')}
        reducedMotion={reducedMotion}
      />

      {/* The attacker's search words: too long for the quotes, until they're boxed */}
      <Block
        position={attack}
        size={attackSize}
        color={palette.pink}
        highlighted={highlight.has('attack')}
        reducedMotion={reducedMotion}
      />

      {/* The parameter box: see-through, closed round the search words */}
      <Block
        position={boxed ? [0, 0.4, ROW_Z] : [0, HIDDEN_Y, ROW_Z]}
        size={[1.7, 0.8, 0.8]}
        color={palette.teal}
        opacity={0.35}
        highlighted={highlight.has('parameter-box')}
        reducedMotion={reducedMotion}
      />

      {/* The database and its accounts table */}
      <Block
        position={[3.8, 0.8, ROW_Z]}
        size={[1.6, 1.6, 2]}
        color={palette.slate}
        highlighted={highlight.has('database')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[3.8, leaking ? 0.9 : 0.3, 1.8]}
        size={[1.2, 0.6, 0.9]}
        color={palette.yellow}
        highlighted={highlight.has('accounts')}
        reducedMotion={reducedMotion}
      />

      {/* Leaked rows: each account's email and hash, sliding out to the attacker */}
      {[0, 1, 2].map((n) => (
        <Block
          key={`leak-${n}`}
          position={leaking ? [-2.4 + n * 0.8, 0.2, 2] : [3.8, HIDDEN_Y, 1.8]}
          size={[0.6, 0.2, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('leak')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The test robot */}
      <Block
        position={tested ? [-1.6, 0.35, 1.8] : [-1.6, HIDDEN_Y, 1.8]}
        size={[0.45, 0.7, 0.35]}
        color={palette.yellow}
        highlighted={highlight.has('robot')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={tested ? [-1.6, 0.9, 1.8] : [-1.6, HIDDEN_Y, 1.8]}
        size={[0.32, 0.32, 0.32]}
        color={palette.yellow}
        highlighted={highlight.has('robot')}
        reducedMotion={reducedMotion}
      />

      {/* The subprocess argument list, one block per argument with gaps between */}
      {ARGS.map((arg) => (
        <Block
          key={arg.id}
          position={[arg.x, shell ? 0.25 : HIDDEN_Y, SHELL_Z]}
          size={[arg.w, 0.5, 0.6]}
          color={arg.color}
          highlighted={highlight.has('shell-args')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The word, with the attacker's semicolon and command trapped inside its own box */}
      <Block
        position={[0.2, shell ? 0.25 : HIDDEN_Y, SHELL_Z]}
        size={[1.5, 0.3, 0.3]}
        color={palette.pink}
        highlighted={highlight.has('shell-word')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.2, shell ? 0.4 : HIDDEN_Y, SHELL_Z]}
        size={[2, 0.8, 0.8]}
        color={palette.teal}
        opacity={0.35}
        highlighted={highlight.has('shell-word')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
