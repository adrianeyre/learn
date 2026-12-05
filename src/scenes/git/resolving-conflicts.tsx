import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './resolving-conflicts.meta';

/**
 * Git · Resolving Conflicts — menu.txt as a board of line bars. Two edits
 * (teal and orange) fly at the same coffee line and collide; the line opens
 * into conflict markers; the file is fixed by dropping the markers and the
 * unwanted line; a merge commit joins the two branches; then the markers
 * return for a rebase, with the replayed commit dropping in from above.
 */

const LINE_W = 3;
const LINE_H = 0.3;
const GAP = 0.4;
const BOTTOM = 0.35;
/** The six menu lines below the coffee line, which never conflict. */
const REST = ['tea', 'chocolate', 'toast', 'flat-white', 'scone', 'porridge'] as const;

type RowKind = 'plain' | 'marker' | 'ours' | 'theirs';
interface Row {
  key: string;
  kind: RowKind;
}

const MARKER_ROWS: readonly Row[] = [
  { key: 'm1', kind: 'marker' },
  { key: 'ours', kind: 'ours' },
  { key: 'm2', kind: 'marker' },
  { key: 'theirs', kind: 'theirs' },
  { key: 'm3', kind: 'marker' },
];

/** Height of row `i` (counted from the top) in a file of `count` rows. */
function rowY(i: number, count: number): number {
  return BOTTOM + (count - 1 - i) * GAP;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const markers = stepId === 'read-the-markers' || stepId === 'conflicts-in-a-rebase';
  const colliding = stepId === 'make-a-conflict';
  const intro = stepId === 'what-is-a-conflict';
  const backedOut = stepId === 'back-out';
  const fixed = stepId === 'fix-the-file' || stepId === 'finish-the-merge';
  const merged = stepId === 'finish-the-merge';
  const rebasing = stepId === 'conflicts-in-a-rebase';

  // The coffee line's colour outside the conflict: grey before, teal after aborting, orange once fixed.
  const coffeeKind: RowKind = fixed ? 'theirs' : backedOut ? 'ours' : 'plain';
  const coffeeKey = fixed ? 'theirs' : backedOut ? 'ours' : 'coffee';
  const rows: Row[] = [
    ...(markers ? MARKER_ROWS : [{ key: coffeeKey, kind: coffeeKind }]),
    ...REST.map((key): Row => ({ key, kind: 'plain' })),
  ];
  const count = rows.length;
  const topY = rowY(0, count);
  const colours: Record<RowKind, string> = {
    plain: palette.slate,
    marker: palette.yellow,
    ours: palette.teal,
    theirs: palette.orange,
  };
  const lit = (kind: RowKind, index: number): boolean =>
    (kind === 'marker' && highlight.has('markers')) ||
    (kind === 'ours' && highlight.has('ours')) ||
    (kind === 'theirs' && (highlight.has('theirs') || (rebasing && highlight.has('replayed')))) ||
    (index === 0 && highlight.has('same-line'));

  /** Pieces removed when the file was fixed, left lying on the floor. */
  const dropped: readonly { key: string; kind: RowKind; position: Vec3 }[] = fixed
    ? [
        { key: 'm1', kind: 'marker', position: [-3.6, 0.15, 1.4] },
        { key: 'ours', kind: 'ours', position: [-3.4, 0.15, 0.6] },
        { key: 'm2', kind: 'marker', position: [-3.8, 0.15, -0.2] },
        { key: 'm3', kind: 'marker', position: [-3.5, 0.15, -1] },
      ]
    : [];

  // The two edits: waiting at the sides, crashing together, or (after aborting) the orange one pushed away.
  const showEdits = intro || colliding || backedOut;
  const editY = rowY(0, 1 + REST.length);
  const tealEdit: Vec3 = colliding ? [-0.55, editY, 0.6] : [-3.6, editY, 0.6];
  const orangeEdit: Vec3 = colliding ? [0.55, editY, 0.6] : backedOut ? [4.6, editY, 0.6] : [3.6, editY, 0.6];

  return (
    <>
      <Lights />
      <Floor />
      {/* The file: a see-through board with one bar per line */}
      <Block
        position={[0, (topY + BOTTOM) / 2, -0.25]}
        size={[LINE_W + 0.5, topY - BOTTOM + 0.8, 0.12]}
        color={palette.slate}
        opacity={0.25}
        reducedMotion={reducedMotion}
      />
      {rows.map((row, i) => (
        <Block
          key={row.key}
          position={[0, rowY(i, count), 0]}
          size={[LINE_W, LINE_H, 0.2]}
          color={colours[row.kind]}
          highlighted={lit(row.kind, i)}
          reducedMotion={reducedMotion}
        />
      ))}
      {dropped.map((piece) => (
        <Block
          key={piece.key}
          position={piece.position}
          size={[LINE_W * 0.6, LINE_H, 0.2]}
          color={colours[piece.kind]}
          opacity={0.6}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The pink glow round the clashing coffee line */}
      {colliding ? (
        <Block
          position={[0, topY, 0]}
          size={[LINE_W + 0.4, LINE_H + 0.3, 0.5]}
          color={palette.pink}
          opacity={0.4}
          highlighted={highlight.has('conflict')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* The two edits aimed at the same line */}
      {showEdits ? (
        <>
          <Block
            position={tealEdit}
            size={[1, 0.5, 0.5]}
            color={palette.teal}
            highlighted={highlight.has('edits') || highlight.has('conflict')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={orangeEdit}
            size={[1, 0.5, 0.5]}
            color={palette.orange}
            highlighted={highlight.has('edits') || highlight.has('conflict')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* The merge commit joining the teal and orange commits */}
      {merged ? (
        <>
          <Block
            position={[-1, topY + 0.9, 0]}
            size={[0.5, 0.5, 0.5]}
            color={palette.teal}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[1, topY + 0.9, 0]}
            size={[0.5, 0.5, 0.5]}
            color={palette.orange}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0, topY + 1.7, 0]}
            size={[0.7, 0.7, 0.7]}
            color={palette.violet}
            highlighted={highlight.has('merge-commit')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {/* In a rebase, the replayed commit comes down from above onto the new base */}
      {rebasing ? (
        <Block
          position={[0, topY + 1, 0]}
          size={[0.6, 0.6, 0.6]}
          color={palette.orange}
          highlighted={highlight.has('replayed')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
