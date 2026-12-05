import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './reading-error-messages-and-stack-traces.meta';

/**
 * Debugging & Troubleshooting · Reading Error Messages & Stack Traces — the kiosk order's traceback as towers of
 * frames. The left tower is the original ValueError: the café's parse_order and parse_time (violet), Python's
 * _strptime.py (teal) and the exception (pink). The right tower is the chained OrderError: <frozen runpy> (slate),
 * the café's frames from __main__.py down to parse_order (violet) and the OrderError (pink). A small bridge between
 * them is the "direct cause" sentence. parse_time, the last frame in the café's code, is the frame that matters.
 */

const HIDDEN_Y = -2;
const FRAME_HEIGHT = 0.42;
const GAP = 0.06;

type Kind = 'runpy' | 'cafe' | 'library' | 'exception';

interface Frame {
  id: string;
  kind: Kind;
}

// Bottom to top, as the frames stack up (the printout lists them top to bottom, oldest first).
const ORIGINAL: readonly Frame[] = [
  { id: 'parse-order-1', kind: 'cafe' },
  { id: 'parse-time', kind: 'cafe' },
  { id: 'strptime-datetime', kind: 'library' },
  { id: 'strptime', kind: 'library' },
  { id: 'exception', kind: 'exception' },
];

const CHAINED: readonly Frame[] = [
  { id: 'runpy-1', kind: 'runpy' },
  { id: 'runpy-2', kind: 'runpy' },
  { id: 'module', kind: 'cafe' },
  { id: 'main', kind: 'cafe' },
  { id: 'receipt', kind: 'cafe' },
  { id: 'load-orders', kind: 'cafe' },
  { id: 'parse-order-2', kind: 'cafe' },
  { id: 'order-error', kind: 'exception' },
];

const COLORS: Record<Kind, string> = {
  runpy: palette.slate,
  cafe: palette.violet,
  library: palette.teal,
  exception: palette.pink,
};

function isHighlighted(frame: Frame, highlight: ReadonlySet<string>): boolean {
  if (highlight.has(frame.id)) return true;
  if (frame.kind === 'cafe' && highlight.has('cafe-frames')) return true;
  if (frame.kind === 'library' && highlight.has('library')) return true;
  if (frame.kind === 'runpy' && highlight.has('runpy')) return true;
  return false;
}

function frameY(index: number): number {
  return FRAME_HEIGHT / 2 + index * (FRAME_HEIGHT + GAP);
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shown = stepId !== null;
  const chainShown = shown && stepId !== 'errors-are-clues' && stepId !== 'bottom-up';
  // Until the chain is introduced, the single tower stands in the middle.
  const leftX = chainShown ? -1.5 : 0;

  return (
    <>
      <Lights />
      <Floor size={12} />

      {/* The original exception's tower */}
      {ORIGINAL.map((frame, index) => (
        <Block
          key={frame.id}
          position={[leftX, shown ? frameY(index) : HIDDEN_Y, 0]}
          size={frame.id === 'parse-time' ? [1.9, FRAME_HEIGHT, 1] : [1.7, FRAME_HEIGHT, 0.9]}
          color={COLORS[frame.kind]}
          highlighted={isHighlighted(frame, highlight)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The "direct cause" bridge from the first tower to the second */}
      <Block
        position={chainShown ? [0, frameY(4), 0] : [0, HIDDEN_Y, 0]}
        size={[1.1, 0.12, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('chain')}
        reducedMotion={reducedMotion}
      />

      {/* The chained OrderError's tower */}
      {CHAINED.map((frame, index) => (
        <Block
          key={frame.id}
          position={[1.5, chainShown ? frameY(index) : HIDDEN_Y, 0]}
          size={[1.7, FRAME_HEIGHT, 0.9]}
          color={COLORS[frame.kind]}
          highlighted={isHighlighted(frame, highlight)}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
