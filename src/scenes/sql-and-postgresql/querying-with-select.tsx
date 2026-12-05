import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './querying-with-select.meta';

/**
 * SQL & PostgreSQL · Querying with SELECT — the suppliers table on the left as a grid of blocks (columns across,
 * rows going forward, dark headings at the back), and the answer a SELECT builds on the right. The answer shows
 * every column, then only the chosen ones, then renamed (yellow headings), then with a worked-out pink column whose
 * cells vanish where the table's phone is NULL. DISTINCT drops a column of repeats down to one of each colour, and
 * expanded display turns two rows on their side as records.
 */

const TABLE_X = -4.2;
const ANSWER_X = 1;
const CELL = 0.62;
const ROW = 0.55;
const HIDDEN = -1.5;
const HEADING = '#2a2140';
const COLUMNS = [palette.slate, palette.violet, palette.orange, palette.teal, palette.yellow];
const ROWS = 7;
/** Rows whose phone (column 3) is NULL. */
const NULL_ROWS = [2, 4];
/** The colours of the category column that DISTINCT works on: three different values, repeated. */
const CATEGORIES = [
  palette.violet,
  palette.violet,
  palette.teal,
  palette.pink,
  palette.violet,
  palette.teal,
  palette.pink,
];
const DISTINCT_X = 1.6;

function rowZ(r: number): number {
  return -1.4 + r * ROW;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const showAnswer = step !== '';
  // Which table columns the answer holds, in order.
  const answerColumns =
    step === '' || step === 'what-select-does'
      ? [0, 1, 2, 3, 4]
      : ['distinct', 'readable-answers'].includes(step)
        ? []
        : [1, 4];
  const showExpression = step === 'expressions' || step === 'text-and-null';
  const renamed = ['aliases', 'expressions', 'text-and-null'].includes(step);
  const showDistinct = step === 'distinct';
  const showRecords = step === 'readable-answers';
  const nullsVisible = step === 'text-and-null';

  const blocks: { key: string; position: Vec3; size: Vec3; color: string; lit: boolean; opacity?: number }[] = [];

  // The table: headings at the back, then 7 rows. Phone cells that are NULL are faint glass.
  COLUMNS.forEach((color, c) => {
    const x = TABLE_X + c * CELL;
    const chosen = highlight.has('chosen-columns') && (c === 1 || c === 4);
    blocks.push({ key: `th-${c}`, position: [x, 0.2, -2.1], size: [0.56, 0.4, 0.4], color: HEADING, lit: chosen });
    for (let r = 0; r < ROWS; r++) {
      const isNull = c === 3 && NULL_ROWS.includes(r);
      blocks.push({
        key: `t-${c}-${r}`,
        position: [x, 0.12, rowZ(r)],
        size: [0.56, 0.24, 0.45],
        color: isNull ? '#ffffff' : color,
        lit: chosen || (isNull && highlight.has('null-cells')),
        opacity: isNull ? 0.35 : 1,
      });
    }
  });

  // The answer: the chosen columns (and the worked-out one), each with a heading.
  const shown = showExpression ? [...answerColumns, 'expression' as const] : answerColumns;
  for (let c = 0; c < COLUMNS.length; c++) {
    const at = answerColumns.indexOf(c);
    const x = ANSWER_X + Math.max(at, 0) * CELL;
    const visible = showAnswer && at >= 0;
    blocks.push({
      key: `ah-${c}`,
      position: [x, visible ? 0.2 : HIDDEN, -2.1],
      size: [0.56, 0.4, 0.4],
      color: renamed ? palette.yellow : HEADING,
      lit: highlight.has('answer-headings') || highlight.has('answer'),
    });
    for (let r = 0; r < ROWS; r++) {
      const isNull = c === 3 && NULL_ROWS.includes(r);
      blocks.push({
        key: `a-${c}-${r}`,
        position: [x, visible ? 0.12 : HIDDEN, rowZ(r)],
        size: [0.56, 0.24, 0.45],
        color: isNull ? '#ffffff' : (COLUMNS[c] ?? HEADING),
        lit: highlight.has('answer'),
        opacity: isNull ? 0.35 : 1,
      });
    }
  }
  const exprX = ANSWER_X + (shown.length - 1) * CELL;
  blocks.push({
    key: 'eh',
    position: [exprX, showExpression ? 0.2 : HIDDEN, -2.1],
    size: [0.56, 0.4, 0.4],
    color: palette.yellow,
    lit: highlight.has('expression-column'),
  });
  for (let r = 0; r < ROWS; r++) {
    const gone = nullsVisible && NULL_ROWS.includes(r);
    blocks.push({
      key: `e-${r}`,
      position: [exprX, showExpression && !gone ? 0.12 : HIDDEN, rowZ(r)],
      size: [0.56, 0.24, 0.45],
      color: palette.pink,
      lit: highlight.has('expression-column'),
    });
  }

  // DISTINCT: a column of seven category blocks in the table's place, and three that come through.
  CATEGORIES.forEach((color, r) => {
    blocks.push({
      key: `dc-${r}`,
      position: [DISTINCT_X - 1.6, showDistinct ? 0.12 : HIDDEN, rowZ(r)],
      size: [0.56, 0.24, 0.45],
      color,
      lit: false,
    });
  });
  [palette.violet, palette.teal, palette.pink].forEach((color, i) => {
    blocks.push({
      key: `d-${i}`,
      position: [DISTINCT_X + 0.6, showDistinct ? 0.12 : HIDDEN, rowZ(i + 2)],
      size: [0.56, 0.24, 0.45],
      color,
      lit: highlight.has('distinct'),
    });
  });

  // Expanded display: two rows on their side, one column per line.
  for (let k = 0; k < 2; k++) {
    for (let c = 0; c < COLUMNS.length; c++) {
      blocks.push({
        key: `x-${k}-${c}`,
        position: [ANSWER_X + 0.4 + k * 1.8, showRecords ? 0.12 : HIDDEN, rowZ(c + 1)],
        size: [1.4, 0.24, 0.45],
        color: COLUMNS[c] ?? HEADING,
        lit: highlight.has('records'),
      });
    }
  }

  return (
    <>
      <Lights />
      <Floor size={18} />
      {/* The arrow from the table to the answer */}
      <Block position={[-0.6, 0.03, 0]} size={[0.9, 0.06, 0.3]} color="#ffffff" reducedMotion={reducedMotion} />
      {blocks.map((b) => (
        <Block
          key={b.key}
          position={b.position}
          size={b.size}
          color={b.color}
          highlighted={b.lit}
          opacity={b.opacity ?? 1}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
