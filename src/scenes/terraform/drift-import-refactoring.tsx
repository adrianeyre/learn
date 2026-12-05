import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './drift-import-refactoring.meta';

/**
 * Terraform · Drift, Import & Refactoring — the café's containers in a row, with a code card and a state book that
 * describe them. The menu drifts out of line and a refresh-only scanner finds it; the hand-made till joins the row
 * and gets a page in the state book; a tall generated draft stands beside the neat code card; the specials label
 * moves to a new post while the container stays put; and the till's page lifts out of the book while the till
 * keeps standing.
 */

const ORDER = [
  'when-reality-changes',
  'spot-drift-with-refresh-only',
  'import-with-an-import-block',
  'review-generated-config',
  'rename-with-moved',
  'terraform-state-commands',
];

const HIDDEN = -3;
const MENU_X = -1;
const SPECIALS_X = 0.6;
const ORDERS_X = 2.2;
const TILL_X = 3.8;
const BOOK_X = -4;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : ORDER.indexOf(stepId);
  const drifted = stepId === 'when-reality-changes' || stepId === 'spot-drift-with-refresh-only';
  const scanning = stepId === 'spot-drift-with-refresh-only';
  const tillManaged = at >= 2;
  const generated = stepId === 'review-generated-config';
  const renamed = at >= 4;
  const forgotten = stepId === 'terraform-state-commands';

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The code card and the state book, which both describe the café */}
      <Block
        position={[BOOK_X, 0.7, -1.1]}
        size={[0.9, 1.4, 0.1]}
        color="#fff7ea"
        highlighted={highlight.has('code')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[BOOK_X, 0.3, 1]}
        size={[1.1, 0.6, 0.9]}
        color={palette.slate}
        highlighted={highlight.has('state')}
        reducedMotion={reducedMotion}
      />

      {/* The till's page in the state book: added by the import, lifted out by terraform state rm */}
      <Block
        position={forgotten ? [BOOK_X + 0.9, 1.5, 1] : [BOOK_X, tillManaged ? 0.65 : HIDDEN, 1]}
        size={[0.9, 0.06, 0.7]}
        color="#fff7ea"
        highlighted={highlight.has('state-page')}
        reducedMotion={reducedMotion}
      />

      {/* Terraform's generated draft: a tall, see-through stack beside the neat code card */}
      <Block
        position={[BOOK_X - 1.2, generated ? 1.3 : HIDDEN, -1.1]}
        size={[0.9, 2.6, 0.3]}
        color={palette.orange}
        opacity={0.6}
        highlighted={highlight.has('generated')}
        reducedMotion={reducedMotion}
      />

      {/* The menu: steps out of line and turns pink when it drifts */}
      <Block
        position={[MENU_X, 0.6, drifted ? 1 : 0]}
        size={[1, 1.2, 1]}
        color={drifted ? palette.pink : palette.teal}
        highlighted={highlight.has('menu')}
        reducedMotion={reducedMotion}
      />

      {/* The specials page stays put, while its label moves from one post to the other */}
      <Block
        position={[SPECIALS_X, 0.6, 0]}
        size={[1, 1.2, 1]}
        color={palette.teal}
        highlighted={highlight.has('specials')}
        reducedMotion={reducedMotion}
      />
      {[-0.9, 0.9].map((z) => (
        <Block
          key={`post-${z}`}
          position={[SPECIALS_X, 0.9, z]}
          size={[0.08, 1.8, 0.08]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[SPECIALS_X, 1.9, renamed ? 0.9 : -0.9]}
        size={[0.5, 0.3, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('label')}
        reducedMotion={reducedMotion}
      />

      {/* The orders store */}
      <Block
        position={[ORDERS_X, 0.6, 0]}
        size={[1, 1.2, 1]}
        color={palette.teal}
        highlighted={highlight.has('orders')}
        reducedMotion={reducedMotion}
      />

      {/* The till, made by hand, joins the row once it's imported */}
      <Block
        position={[TILL_X, tillManaged ? 0.6 : HIDDEN, 0]}
        size={[1, 1.2, 1]}
        color={palette.orange}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />

      {/* The refresh-only scanner, stopped over the drifted menu */}
      <Block
        position={[MENU_X, scanning ? 1.7 : HIDDEN, 1]}
        size={[1.4, 0.12, 1.4]}
        color={palette.yellow}
        opacity={0.8}
        highlighted={highlight.has('scanner')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
