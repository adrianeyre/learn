import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './comments-docstrings-and-self-explaining-code.meta';

/**
 * Clean Code · Comments, Docstrings & Self-Explaining Code — four functions (make_receipt, kitchen_ticket,
 * discount_for, the total lines) with comment tags above them. Repeating comments fade away, wrong ones flash pink,
 * the kitchen comment is replaced by an is_drink block, the VAT comment turns teal as a "why" comment, and violet
 * docstring plaques rise in front of the public functions. The private helper steps back and a check light comes on.
 */

const ORDER = [
  'why-not-what',
  'wrong-comments',
  'replace-with-names',
  'comments-worth-keeping',
  'docstrings-pep-257',
  'what-goes-in-a-docstring',
  'public-functions-first',
  'keep-them-true',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;

/** The four functions, left to right. */
const FUNCTION_X = [-4, -1.5, 1.5, 4] as const;
const MAKE_RECEIPT = 0;
const KITCHEN_TICKET = 1;
const DISCOUNT_FOR = 2;
const TOTAL_LINES = 3;

/**
 * The comment tags: which function each floats over, how high, and what happens to it.
 * 0 "# make the receipt", 1 "#print(DEBUG)", 2 "# kitchen only needs food", 3 "# 10% off...", 4 "# add VAT".
 */
const COMMENTS = [
  { fn: MAKE_RECEIPT, level: 0 },
  { fn: MAKE_RECEIPT, level: 1 },
  { fn: KITCHEN_TICKET, level: 0 },
  { fn: DISCOUNT_FOR, level: 0 },
  { fn: TOTAL_LINES, level: 0 },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const wrongShown = reached(stepId, 'wrong-comments');
  const named = reached(stepId, 'replace-with-names');
  const whyKept = reached(stepId, 'comments-worth-keeping');
  const docstrings = reached(stepId, 'docstrings-pep-257');
  const detail = reached(stepId, 'what-goes-in-a-docstring');
  const privateBack = reached(stepId, 'public-functions-first');

  function functionZ(fn: number): number {
    return fn === TOTAL_LINES && privateBack ? -1.4 : 0;
  }

  /** Whether a comment has faded away by this shot. */
  function commentGone(comment: number): boolean {
    if (comment === 0 || comment === 1) return wrongShown;
    if (comment === 2) return named;
    if (comment === 3) return docstrings;
    return false;
  }

  function commentColor(comment: number): string {
    if (comment === 4) return whyKept ? palette.teal : wrongShown ? palette.pink : palette.slate;
    if (comment === 3 && wrongShown) return palette.pink;
    return palette.slate;
  }

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The four functions: orange for public, grey once the helper is marked private */}
      {FUNCTION_X.map((x, fn) => (
        <Block
          key={`fn-${fn}`}
          position={[x, 0.45, functionZ(fn)]}
          size={[1.4, 0.9, 1]}
          color={fn === TOTAL_LINES && privateBack ? palette.slate : palette.orange}
          highlighted={fn === TOTAL_LINES && highlight.has('private')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Comment tags floating above them; the ones that go sink into the floor */}
      {COMMENTS.map((comment, i) => {
        const gone = commentGone(i);
        return (
          <Block
            key={`comment-${i}`}
            position={[FUNCTION_X[comment.fn]!, gone ? HIDDEN_Y : 1.3 + comment.level * 0.45, functionZ(comment.fn)]}
            size={[1.3, 0.28, 0.1]}
            color={commentColor(i)}
            opacity={gone ? 0.2 : 1}
            highlighted={
              highlight.has('comments') ||
              (highlight.has('wrong') && (i === 3 || i === 4)) ||
              (highlight.has('why') && i === 4)
            }
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* is_drink: a small function that replaces the kitchen comment */}
      <Block
        position={[-0.3, named ? 0.3 : HIDDEN_Y, 0.4]}
        size={[0.6, 0.6, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('is-drink')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.3, privateBack ? 0.3 : HIDDEN_Y, 0.8]}
        size={[0.5, 0.4, 0.06]}
        color={palette.violet}
        highlighted={highlight.has('docstrings')}
        reducedMotion={reducedMotion}
      />

      {/* Docstring plaques standing in front of the three public functions */}
      {[MAKE_RECEIPT, KITCHEN_TICKET, DISCOUNT_FOR].map((fn) => (
        <Block
          key={`doc-${fn}`}
          position={[FUNCTION_X[fn]!, docstrings ? 0.75 : HIDDEN_Y, 0.65]}
          size={[1.2, 0.3, 0.06]}
          color={palette.violet}
          highlighted={highlight.has('docstrings')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* make_receipt's longer docstring: the detail under the summary */}
      <Block
        position={[FUNCTION_X[MAKE_RECEIPT], detail ? 0.3 : HIDDEN_Y, 0.65]}
        size={[1.2, 0.45, 0.06]}
        color={palette.violet}
        opacity={0.7}
        highlighted={highlight.has('detail') || highlight.has('docstrings')}
        reducedMotion={reducedMotion}
      />

      {/* The docstring check: a teal light on a post */}
      <Block
        position={[5.8, privateBack ? 0.6 : HIDDEN_Y, 1]}
        size={[0.3, 1.2, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[5.8, privateBack ? 1.45 : HIDDEN_Y, 1]}
        size={[0.55, 0.45, 0.55]}
        color={palette.teal}
        highlighted={highlight.has('check')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
