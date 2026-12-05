import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './writing-plainly.meta';

/**
 * Communicating Clearly · Writing Plainly — the old cleaning checklist as one dense slab of text dotted with
 * shorthand, which turns into plain words, breaks into short sentences, gains a verb at the start of each line and
 * spreads out into five numbered steps that Mei can follow mid-shift.
 */

const PERSON: Vec3 = [0.4, 1.3, 0.4];
const HIDDEN_Y = -1.5;
const LINE_COUNT = 5;

/** Shorthand marks on the dense slab, as [x, y] on its front face. */
const JARGON: [number, number][] = [
  [-0.8, 2.3],
  [0.6, 1.9],
  [-0.3, 1.4],
  [0.9, 0.9],
  [-1, 0.6],
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const dense = stepId === 'why-plain-english' || stepId === 'plain-words';
  const plainWords = stepId === 'plain-words';
  const lines = stepId === 'short-sentences' || stepId === 'active-voice' || stepId === 'numbered-steps';
  const verbs = stepId === 'active-voice' || stepId === 'numbered-steps';
  const numbered = stepId === 'numbered-steps';

  /** Height of line i (0 at the top): close together as sentences, further apart as numbered steps. */
  const lineY = (i: number) => (numbered ? 2.9 - i * 0.6 : 2.3 - i * 0.42);
  const lineX = numbered ? 0.3 : 0;

  return (
    <>
      <Lights />
      <Floor size={12} />

      {/* The old checklist: one dense slab of text */}
      <Block
        position={[0, dense ? 1.5 : HIDDEN_Y, 0]}
        size={[2.6, 2.4, 0.2]}
        color={palette.slate}
        highlighted={dense && highlight.has('wall')}
        reducedMotion={reducedMotion}
      />

      {/* Shorthand on the slab: pink, then swapped for plain words (teal) */}
      {JARGON.map(([x, y], i) => (
        <Block
          key={`jargon-${i}`}
          position={[x, dense ? y : HIDDEN_Y, 0.14]}
          size={[0.4, 0.2, 0.08]}
          color={plainWords ? palette.teal : palette.pink}
          highlighted={plainWords && highlight.has('words')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Short sentences: five separate bars */}
      {Array.from({ length: LINE_COUNT }, (_, i) => (
        <Block
          key={`line-${i}`}
          position={[lineX, lines ? lineY(i) : HIDDEN_Y, 0]}
          size={[2, 0.26, 0.2]}
          color={palette.slate}
          highlighted={lines && highlight.has('lines')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The verb first: an orange mark at the start of each line */}
      {Array.from({ length: LINE_COUNT }, (_, i) => (
        <Block
          key={`verb-${i}`}
          position={[lineX - 0.75, verbs ? lineY(i) : HIDDEN_Y, 0.14]}
          size={[0.4, 0.2, 0.08]}
          color={palette.orange}
          highlighted={verbs && highlight.has('verbs')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Numbered steps: a teal number beside each line */}
      {Array.from({ length: LINE_COUNT }, (_, i) => (
        <Block
          key={`number-${i}`}
          position={[-1.1, numbered ? lineY(i) : HIDDEN_Y, 0]}
          size={[0.3, 0.3, 0.3]}
          color={palette.teal}
          highlighted={numbered && highlight.has('numbers')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Mei, who has to follow it, and you */}
      <Block
        position={numbered ? [1.9, PERSON[1] / 2, 1.2] : [1.2, PERSON[1] / 2, 2.4]}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('mei')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.2, PERSON[1] / 2, 2.6]}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
