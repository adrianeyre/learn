import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './errors-that-help.meta';

/**
 * API Design · Errors That Help — a purple order card is sent to a grey server tower. First a small blank grey
 * card comes back, beside errors of other shapes, and three readers can't tell what to fix. Then a tall teal
 * Problem Details card with five rows replaces it, and an orange pointer reaches to the order's item row. Last,
 * four Problem Details cards of the same shape stand in a row.
 */

const PAPER = '#f4efe6';
const GREY = '#b7b3c2';

const BLANK_SHOWN = new Set(['errors-that-dont-help', 'who-reads-an-error']);
const PROBLEM_SHOWN = new Set(['problem-details', 'helpful-errors-in-the-cafe']);

/** A standing card with some rows on its face. */
function Card({
  at,
  size,
  color,
  rows,
  rowColor = PAPER,
  highlighted = false,
  reducedMotion,
}: {
  at: Vec3;
  size: Vec3;
  color: string;
  rows: number;
  rowColor?: string;
  highlighted?: boolean;
  reducedMotion: boolean;
}) {
  const gap = size[1] / (rows + 1);
  return (
    <>
      <Block position={at} size={size} color={color} highlighted={highlighted} reducedMotion={reducedMotion} />
      {Array.from({ length: rows }, (_, i) => (
        <Block
          key={`row-${i}`}
          position={[at[0], at[1] + size[1] / 2 - gap * (i + 1), at[2] + size[2] / 2 + 0.02]}
          size={[size[0] * 0.8, Math.min(0.28, gap * 0.6), 0.03]}
          color={rowColor}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const blankShown = stepId !== null && BLANK_SHOWN.has(stepId);
  const problemShown = stepId !== null && PROBLEM_SHOWN.has(stepId);
  const pointerShown = stepId === 'helpful-errors-in-the-cafe';
  const readersShown = stepId === 'who-reads-an-error';
  const rowShown = stepId === 'writing-errors-that-help';

  return (
    <>
      <Lights />
      <Floor />

      {/* The order: a purple card with three rows (customer, item, quantity) */}
      <Block
        position={[-3.2, 1.3, 0]}
        size={[1.6, 2.2, 0.12]}
        color={palette.violet}
        highlighted={highlight.has('order')}
        reducedMotion={reducedMotion}
      />
      <Block position={[-3.2, 1.9, 0.08]} size={[1.3, 0.35, 0.04]} color={PAPER} reducedMotion={reducedMotion} />
      <Block
        position={[-3.2, 1.3, 0.08]}
        size={[1.3, 0.35, 0.04]}
        color={pointerShown ? palette.yellow : PAPER}
        highlighted={highlight.has('item-row')}
        reducedMotion={reducedMotion}
      />
      <Block position={[-3.2, 0.7, 0.08]} size={[1.3, 0.35, 0.04]} color={PAPER} reducedMotion={reducedMotion} />

      {/* The café's API: a grey server tower */}
      <Block
        position={[3.4, 1.5, -0.4]}
        size={[1.2, 3, 1.2]}
        color={palette.slate}
        highlighted={highlight.has('server')}
        reducedMotion={reducedMotion}
      />
      {[0.6, 1.2, 1.8, 2.4].map((y) => (
        <Block
          key={`slot-${y}`}
          position={[3.4, y, 0.22]}
          size={[0.8, 0.08, 0.04]}
          color={palette.teal}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The unhelpful answer: a small blank grey card, and errors of other shapes lying beside it */}
      {blankShown && (
        <>
          <Card
            at={[0.4, 0.7, 0.5]}
            size={[0.9, 1.1, 0.08]}
            color={GREY}
            rows={1}
            highlighted={highlight.has('blank-card')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[1.6, 0.05, 1]}
            size={[1.2, 0.08, 0.5]}
            color={GREY}
            highlighted={highlight.has('odd-shapes')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[1.5, 0.05, 1.8]}
            size={[0.4, 0.08, 1]}
            color={GREY}
            highlighted={highlight.has('odd-shapes')}
            reducedMotion={reducedMotion}
          />
        </>
      )}

      {/* Who reads it: a client developer, their code, and the person at the till */}
      {readersShown && (
        <>
          <Block
            position={[-1.6, 0.5, 2.2]}
            size={[0.5, 1, 0.4]}
            color={palette.orange}
            highlighted={highlight.has('readers')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[-1.6, 1.2, 2.2]}
            size={[0.34, 0.34, 0.34]}
            color={palette.orange}
            highlighted={highlight.has('readers')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[-0.4, 0.3, 2.4]}
            size={[0.6, 0.6, 0.6]}
            color={palette.teal}
            highlighted={highlight.has('readers')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0.8, 0.5, 2.2]}
            size={[0.5, 1, 0.4]}
            color={palette.pink}
            highlighted={highlight.has('readers')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0.8, 1.2, 2.2]}
            size={[0.34, 0.34, 0.34]}
            color={palette.pink}
            highlighted={highlight.has('readers')}
            reducedMotion={reducedMotion}
          />
        </>
      )}

      {/* The helpful answer: a tall teal Problem Details card with five rows */}
      {problemShown && (
        <Card
          at={[0.4, 1.3, 0]}
          size={[1.4, 2.4, 0.12]}
          color={palette.teal}
          rows={5}
          highlighted={highlight.has('problem-card')}
          reducedMotion={reducedMotion}
        />
      )}

      {/* The pointer from the card's errors list to the order's item row */}
      {pointerShown && (
        <Block
          position={[-1.4, 1.3, 0.12]}
          size={[2.1, 0.08, 0.08]}
          color={palette.orange}
          highlighted={highlight.has('pointer')}
          reducedMotion={reducedMotion}
        />
      )}

      {/* One shape for every error: four Problem Details cards in a row */}
      {rowShown &&
        [-2, -0.6, 0.8, 2.2].map((x) => (
          <Card
            key={`card-${x}`}
            at={[x, 0.85, 2]}
            size={[1, 1.6, 0.1]}
            color={palette.teal}
            rows={5}
            highlighted={highlight.has('card-row')}
            reducedMotion={reducedMotion}
          />
        ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
