import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './logs-that-help.meta';

/**
 * Observability · Logs That Help — a wall of log lines. As free text, each line is a ragged grey slab, and some carry
 * a card number. Structured, each becomes a row of the same columns (time, level, service, message), coloured by
 * level, with extra fields and, on errors, the exception. The card numbers drop out, then a filter pulls the error
 * rows forward.
 */

const HIDDEN_Y = -2;
const ROW_HEIGHT = 0.3;

type Level = 'INFO' | 'WARNING' | 'ERROR';

/** The wall's rows, bottom to top: each with its level, and how its free-text version looked. */
const ROWS: { level: Level; start: number; width: number; card: boolean }[] = [
  { level: 'INFO', start: 0.2, width: 4.2, card: false },
  { level: 'ERROR', start: 0.6, width: 3.2, card: false },
  { level: 'INFO', start: 0, width: 5.4, card: true },
  { level: 'WARNING', start: 0.9, width: 3.6, card: false },
  { level: 'INFO', start: 0.3, width: 4.8, card: true },
  { level: 'ERROR', start: 0.1, width: 2.8, card: false },
  { level: 'INFO', start: 0.7, width: 5.0, card: true },
  { level: 'INFO', start: 0.4, width: 3.9, card: false },
];

const LEVEL_COLOUR: Record<Level, string> = { INFO: palette.teal, WARNING: palette.yellow, ERROR: palette.pink };

/** The structured columns: x centre and width. */
const TIME = { x: -3.3, w: 0.9 };
const LEVEL = { x: -2.4, w: 0.7 };
const SERVICE = { x: -1.6, w: 0.7 };
const MESSAGE = { x: -0.5, w: 1.3 };
const EXTRAS = [
  { x: 0.6, w: 0.7 },
  { x: 1.4, w: 0.7 },
];
const EXCEPTION = [
  { x: 2.4, w: 1.1 },
  { x: 3.6, w: 1.1 },
];

const rowY = (i: number) => 0.35 + i * 0.42;
const LEFT = -3.8;

const EXTRAS_FROM = new Set(['levels-and-fields', 'log-the-exception', 'what-never-to-log', 'filter-the-logs']);
const EXCEPTION_FROM = new Set(['log-the-exception', 'what-never-to-log', 'filter-the-logs']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const freeText = stepId === null || stepId === 'a-wall-of-text';
  const filtering = stepId === 'filter-the-logs';
  const showExtras = stepId !== null && EXTRAS_FROM.has(stepId);
  const showException = stepId !== null && EXCEPTION_FROM.has(stepId);
  const cardsInBin = stepId === 'what-never-to-log';

  return (
    <>
      <Lights />
      <Floor size={16} />

      {ROWS.map((row, i) => {
        const y = rowY(i);
        const isError = row.level === 'ERROR';
        // Filtering pulls the error rows forward and pushes every other row back into the wall.
        const z = filtering ? (isError ? 0.9 : -1.4) : 0;
        const faded = filtering && !isError;
        const errorLit = isError && highlight.has('errors');
        const cell = (x: number, shown: boolean): Vec3 => [x, shown ? y : HIDDEN_Y, z];
        const cellSize = (width: number): Vec3 => [width, ROW_HEIGHT, 0.4];
        const cardIndex = ROWS.slice(0, i).filter((r) => r.card).length;

        return (
          <group key={`row-${i}`}>
            {/* The free-text line: one ragged grey slab */}
            <Block
              position={[LEFT + row.start + row.width / 2, freeText ? y : HIDDEN_Y, 0]}
              size={cellSize(row.width)}
              color={palette.slate}
              reducedMotion={reducedMotion}
            />

            {/* The card number at the end of an Orders line, which later drops into the "never log" pile */}
            {row.card && (
              <Block
                position={
                  freeText
                    ? [LEFT + row.start + row.width + 0.4, y, 0]
                    : cardsInBin
                      ? [-5.6 + cardIndex * 0.15, 0.15 + cardIndex * 0.32, 1.2]
                      : [-5.6, HIDDEN_Y, 1.2]
                }
                size={[0.7, ROW_HEIGHT, 0.4]}
                color={palette.orange}
                highlighted={highlight.has('card')}
                reducedMotion={reducedMotion}
              />
            )}

            {/* The structured row: the same four columns first, on every line */}
            <Block
              position={cell(TIME.x, !freeText)}
              size={cellSize(TIME.w)}
              color={palette.slate}
              highlighted={highlight.has('first-columns') || errorLit}
              reducedMotion={reducedMotion}
              opacity={faded ? 0.35 : 1}
            />
            <Block
              position={cell(LEVEL.x, !freeText)}
              size={cellSize(LEVEL.w)}
              color={LEVEL_COLOUR[row.level]}
              highlighted={highlight.has('first-columns') || highlight.has('levels') || errorLit}
              reducedMotion={reducedMotion}
              opacity={faded ? 0.35 : 1}
            />
            <Block
              position={cell(SERVICE.x, !freeText)}
              size={cellSize(SERVICE.w)}
              color={palette.slate}
              highlighted={highlight.has('first-columns') || errorLit}
              reducedMotion={reducedMotion}
              opacity={faded ? 0.35 : 1}
            />
            <Block
              position={cell(MESSAGE.x, !freeText)}
              size={cellSize(MESSAGE.w)}
              color={palette.yellow}
              highlighted={highlight.has('first-columns') || errorLit}
              reducedMotion={reducedMotion}
              opacity={faded ? 0.35 : 1}
            />

            {/* Extra fields, such as order_id and item */}
            {EXTRAS.map(({ x, w }) => (
              <Block
                key={`extra-${x}`}
                position={cell(x, showExtras)}
                size={cellSize(w)}
                color={palette.violet}
                highlighted={highlight.has('extra') || errorLit}
                reducedMotion={reducedMotion}
                opacity={faded ? 0.35 : 1}
              />
            ))}

            {/* On error rows only: what went wrong, and where */}
            {isError &&
              EXCEPTION.map(({ x, w }) => (
                <Block
                  key={`exception-${x}`}
                  position={cell(x, showException)}
                  size={cellSize(w)}
                  color={palette.pink}
                  highlighted={highlight.has('exception') || errorLit}
                  reducedMotion={reducedMotion}
                />
              ))}
          </group>
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
