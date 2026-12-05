import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './context-windows.meta';

/**
 * How LLMs Work · Context Windows — a long, see-through slate tray is the Practice Model's 512-token window. Blocks
 * inside it are laid left to right, each as wide as its token count (the real counts from `python -m cafe context`):
 * a violet system prompt, teal messages, the two orange allergy messages, a yellow document and a pink space kept for
 * the reply. Messages that are trimmed fall onto the floor in front of the tray, under the place they were.
 */

/** World units per token: the 512-token window is 10.24 units long. */
const UNIT = 0.02;
const WINDOW = 512;
const LEFT = -(WINDOW * UNIT) / 2;
const REPLY = 100;
const GAP = 0.04;
const HIDDEN_Y = -2;
const IN_Y = 0.5;
const FLOOR_Y = 0.25;
const FLOOR_Z = 1.8;

type SegmentId =
  | 'system'
  | 'document'
  | 'summary'
  | 'pinned'
  | 'm1'
  | 'm2'
  | 'm3'
  | 'm4'
  | 'm5'
  | 'm6'
  | 'm7'
  | 'm8'
  | 'm9'
  | 'm10'
  | 'm11'
  | 'm12'
  | 'm13'
  | 'm14'
  | 'm15';

/** Token counts, as `python -m cafe context` prints them (the document and pinned fact are illustrations). */
const TOKENS: Record<SegmentId, number> = {
  system: 44,
  document: 60,
  summary: 55,
  pinned: 20,
  m1: 28,
  m2: 31,
  m3: 29,
  m4: 42,
  m5: 31,
  m6: 36,
  m7: 41,
  m8: 31,
  m9: 39,
  m10: 36,
  m11: 40,
  m12: 61,
  m13: 38,
  m14: 40,
  m15: 8,
};

const MESSAGES: readonly SegmentId[] = [
  'm1',
  'm2',
  'm3',
  'm4',
  'm5',
  'm6',
  'm7',
  'm8',
  'm9',
  'm10',
  'm11',
  'm12',
  'm13',
  'm14',
  'm15',
];
const SEGMENTS: readonly SegmentId[] = ['system', 'document', 'summary', 'pinned', ...MESSAGES];
const ALLERGY = new Set<SegmentId>(['m1', 'm2']);
const FULL: readonly SegmentId[] = ['system', ...MESSAGES];
const NEWEST = MESSAGES.slice(6); // m7 to m15: what trimming keeps
const TRIMMED = MESSAGES.slice(0, 6); // m1 to m6

interface Layout {
  kept: readonly SegmentId[];
  dropped: readonly SegmentId[];
  reply: boolean;
}

const LAYOUTS: Record<string, Layout> = {
  'what-the-model-sees': { kept: ['system', 'document', 'm15'], dropped: [], reply: true },
  'a-long-conversation': { kept: FULL, dropped: [], reply: false },
  'past-the-limit': { kept: FULL, dropped: [], reply: true },
  trimming: { kept: ['system', ...NEWEST], dropped: TRIMMED, reply: true },
  summarising: { kept: ['system', 'summary', ...MESSAGES.slice(7)], dropped: MESSAGES.slice(0, 7), reply: true },
  retrieving: {
    kept: ['system', 'm1', 'm6', ...MESSAGES.slice(7)],
    dropped: ['m2', 'm3', 'm4', 'm5', 'm7'],
    reply: true,
  },
  'choosing-a-strategy': { kept: ['system', 'pinned', ...NEWEST], dropped: TRIMMED, reply: true },
};

const EMPTY: Layout = { kept: [], dropped: [], reply: false };

/** Where each segment starts, in tokens, when the whole chat is laid out in order: dropped blocks fall below it. */
const FULL_START = new Map<SegmentId, number>();
FULL.reduce((start, id) => {
  FULL_START.set(id, start);
  return start + TOKENS[id];
}, 0);

function centre(start: number, tokens: number): number {
  return LEFT + (start + tokens / 2) * UNIT;
}

function width(tokens: number): number {
  return tokens * UNIT - GAP;
}

function colourOf(id: SegmentId): string {
  if (id === 'system') return palette.violet;
  if (id === 'document') return palette.yellow;
  if (id === 'summary' || id === 'pinned' || ALLERGY.has(id)) return palette.orange;
  return palette.teal;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const layout = (stepId !== null ? LAYOUTS[stepId] : undefined) ?? EMPTY;

  const placed = new Map<SegmentId, { x: number; y: number; z: number; overflow: boolean }>();
  let start = 0;
  for (const id of layout.kept) {
    const tokens = TOKENS[id];
    placed.set(id, { x: centre(start, tokens), y: IN_Y, z: 0, overflow: start + tokens > WINDOW });
    start += tokens;
  }
  const replyStart = start;
  for (const id of layout.dropped) {
    placed.set(id, { x: centre(FULL_START.get(id) ?? 0, TOKENS[id]), y: FLOOR_Y, z: FLOOR_Z, overflow: false });
  }

  function isHighlighted(id: SegmentId, overflow: boolean, dropped: boolean): boolean {
    if (highlight.has(id)) return true;
    if (overflow && highlight.has('overflow')) return true;
    if (dropped && highlight.has('dropped')) return true;
    if (ALLERGY.has(id) && highlight.has('allergy')) return true;
    if (id === 'm6' && highlight.has('soup')) return true;
    return colourOf(id) === palette.teal && highlight.has('messages');
  }

  return (
    <>
      <Lights />
      <Floor size={22} />

      {/* The context window: a see-through tray, with a solid end wall at 512 tokens */}
      <Block
        position={[0, IN_Y, 0]}
        size={[WINDOW * UNIT + 0.2, 0.9, 1]}
        color={palette.slate}
        opacity={0.18}
        highlighted={highlight.has('window')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-LEFT + 0.13, IN_Y, 0]}
        size={[0.06, 1.1, 1.1]}
        color={palette.slate}
        highlighted={highlight.has('overflow')}
        reducedMotion={reducedMotion}
      />

      {SEGMENTS.map((id) => {
        const spot = placed.get(id);
        const dropped = layout.dropped.includes(id);
        return (
          <Block
            key={id}
            position={spot ? [spot.x, spot.y, spot.z] : [centre(FULL_START.get(id) ?? 0, TOKENS[id]), HIDDEN_Y, 0]}
            size={[width(TOKENS[id]), 0.5, 0.6]}
            color={colourOf(id)}
            highlighted={isHighlighted(id, spot?.overflow ?? false, dropped)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The room kept free for the reply, straight after whatever was sent */}
      <Block
        position={[centre(replyStart, REPLY), layout.reply ? IN_Y : HIDDEN_Y, 0]}
        size={[width(REPLY), 0.5, 0.6]}
        color={palette.pink}
        opacity={0.55}
        highlighted={highlight.has('reply') || (highlight.has('overflow') && replyStart + REPLY > WINDOW)}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
