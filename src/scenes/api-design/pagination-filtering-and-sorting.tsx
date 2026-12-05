import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './pagination-filtering-and-sorting.meta';

/**
 * API Design · Pagination, Filtering & Sorting — a morning of 23 orders stands in a long row, newest on the left.
 * First one frame closes round all of them. Then a new order arrives at the front: frames placed by position
 * (offset) catch order 19 twice, while a cursor flag after order 19 keeps page 2 on orders 18 to 14. The row
 * splits into pages and the flag moves on. Last, only Sam Okafor's collected orders stay, oldest first, in
 * pages of three, ending at a stop block.
 */

const STEP = 0.42;
const X0 = -5;
const PAGE_GAP = 0.35;
const GLASS = '#dff4ff';

/** Sam Okafor's (C42's) collected orders: the ones the filter keeps. */
const FILTERED = [1, 3, 5, 7, 9, 11, 13, 15, 17];
const WITH_NEW = new Set(['offset-pagination', 'cursor-pagination']);

/** Where the card at place `i` (0 = newest) stands, with gaps between pages when `paged`. */
function slot(i: number, paged: boolean): number {
  return X0 + i * STEP + (paged ? Math.floor(i / 5) * PAGE_GAP : 0);
}

/** Where the filtered card `j` (0 = oldest) stands, in pages of three. */
function filteredSlot(j: number): number {
  return -2.6 + j * 0.55 + Math.floor(j / 3) * 0.5;
}

function Frame({
  from,
  to,
  color,
  highlighted,
  reducedMotion,
}: {
  from: number;
  to: number;
  color: string;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  return (
    <Block
      position={[(from + to) / 2, 0.55, 0]}
      size={[to - from + 0.4, 1.1, 0.8]}
      color={color}
      opacity={0.3}
      highlighted={highlighted}
      reducedMotion={reducedMotion}
    />
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const withNew = stepId !== null && WITH_NEW.has(stepId);
  const paged = stepId === 'page-through-orders';
  const filtered = stepId === 'filter-and-sort';
  const shift = withNew ? 1 : 0;

  // Orders 23 down to 1, newest first.
  const cards = Array.from({ length: 23 }, (_, n) => {
    const id = 23 - n;
    const i = n + shift;
    const j = FILTERED.indexOf(id);
    let at: Vec3 = [slot(i, paged), 0.4, 0];
    if (filtered) at = j >= 0 ? [filteredSlot(j), 0.4, 0.6] : [slot(i, false), -1, 0];
    let color: string = palette.violet;
    if (filtered && j >= 0) color = palette.teal;
    if (stepId === 'offset-pagination' && id === 19) color = palette.yellow;
    const lit =
      (highlight.has('all-orders') && stepId === 'one-long-list') ||
      (highlight.has('repeated') && stepId === 'offset-pagination' && id === 19) ||
      (highlight.has('next-page') && paged && n >= 10 && n <= 14) ||
      (highlight.has('filtered') && filtered && j >= 0);
    return { id, at, color, lit };
  });

  // The cursor flag: after order 19 (place 5, or 6 with the new order), or after order 14 when paging on.
  const flagX =
    stepId === 'cursor-pagination' ? (slot(5, false) + slot(6, false)) / 2 : (slot(9, true) + slot(10, true)) / 2;
  const flagShown = stepId === 'cursor-pagination' || paged;

  return (
    <>
      <Lights />
      <Floor />

      {/* The client asking for the list */}
      <Block
        position={[0, 2.8, -1.6]}
        size={[1, 0.7, 0.7]}
        color={palette.slate}
        highlighted={highlight.has('client')}
        reducedMotion={reducedMotion}
      />

      {/* The morning's orders */}
      {cards.map(({ id, at, color, lit }) => (
        <Block
          key={`order-${id}`}
          position={at}
          size={[0.3, 0.8, 0.5]}
          color={color}
          highlighted={lit}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The new order, 24, which arrives at the front while someone is reading */}
      <Block
        position={withNew ? [slot(0, false), 0.4, 0] : [slot(0, false) - 1, -1, 0]}
        size={[0.3, 0.8, 0.5]}
        color={palette.pink}
        highlighted={highlight.has('new-order') && withNew}
        reducedMotion={reducedMotion}
      />

      {/* One answer holding everything */}
      {stepId === 'one-long-list' && (
        <Frame
          from={slot(0, false)}
          to={slot(22, false)}
          color={GLASS}
          highlighted={false}
          reducedMotion={reducedMotion}
        />
      )}

      {/* Offset: pages marked by position, the first five places and the next five */}
      {stepId === 'offset-pagination' && (
        <>
          <Frame
            from={slot(0, false)}
            to={slot(4, false)}
            color={GLASS}
            highlighted={false}
            reducedMotion={reducedMotion}
          />
          <Frame
            from={slot(5, false)}
            to={slot(9, false)}
            color={palette.orange}
            highlighted={false}
            reducedMotion={reducedMotion}
          />
        </>
      )}

      {/* Cursor: page 1 as it was read, and page 2 starting at the flag */}
      {stepId === 'cursor-pagination' && (
        <>
          <Frame
            from={slot(1, false)}
            to={slot(5, false)}
            color={GLASS}
            highlighted={false}
            reducedMotion={reducedMotion}
          />
          <Frame
            from={slot(6, false)}
            to={slot(10, false)}
            color={palette.orange}
            highlighted={false}
            reducedMotion={reducedMotion}
          />
        </>
      )}

      {/* The cursor: an orange flag on a pole */}
      {flagShown && (
        <>
          <Block
            position={[flagX, 0.75, 0.45]}
            size={[0.06, 1.5, 0.06]}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[flagX + 0.22, 1.3, 0.45]}
            size={[0.44, 0.3, 0.04]}
            color={palette.orange}
            highlighted={highlight.has('cursor')}
            reducedMotion={reducedMotion}
          />
        </>
      )}

      {/* The end of the filtered list: a stop block, next is null */}
      {filtered && (
        <Block
          position={[filteredSlot(8) + 0.8, 0.3, 0.6]}
          size={[0.5, 0.6, 0.5]}
          color={palette.slate}
          highlighted={highlight.has('end')}
          reducedMotion={reducedMotion}
        />
      )}
    </>
  );
}

export default defineScene({ ...meta, Model });
