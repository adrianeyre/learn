import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './variables-quoting.meta';

/**
 * Bash Scripting · Variables & Quoting: a row of variables as glass boxes. The day box takes a value; a clear
 * double-quote wrapper lets the value in while a purple single-quote wrapper keeps `$day` as text; an unquoted file
 * name with a space splits into two pink pieces while the quoted one stays whole; `$( )` drops a command's output into
 * the lines box; `$(( ))` splits a stack of pence into pounds and pence; and a default date drops into an empty box
 * while a trimmed name loses its ending. In the last shot every box is full and the report sits in front.
 */

const DAY_X = -3.2;
const QUOTES_X = -1.4;
const SPLIT_X = 0.6;
const SUB_X = 2.4;
const SUM_X = 3.8;
const BOX = 0.9;

const ORDER = [
  'assign-and-use',
  'single-double-quotes',
  'quote-every-expansion',
  'command-substitution',
  'arithmetic',
  'defaults-and-trimming',
  'report-any-day',
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : ORDER.indexOf(stepId);
  const defaults = stepId === 'defaults-and-trimming';
  const done = stepId === 'report-any-day';
  const dayFilled = at >= 0 && !defaults;
  const linesFilled = at >= 3;
  const summed = at >= 4;

  return (
    <>
      <Lights />
      <Floor />

      {/* The day variable: a glass box, its value inside */}
      <Block
        position={[DAY_X, BOX / 2, 0]}
        size={[BOX, BOX, BOX]}
        color={palette.slate}
        opacity={0.25}
        highlighted={highlight.has('day')}
        reducedMotion={reducedMotion}
      />
      {dayFilled ? (
        <Block
          position={[DAY_X, 0.3, 0]}
          size={[0.5, 0.4, 0.5]}
          color={palette.teal}
          highlighted={highlight.has('day')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {defaults ? (
        <Block
          position={[DAY_X, 0.3, 0]}
          size={[0.5, 0.4, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('default')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Trimming: a file name whose .csv ending slides off */}
      {defaults ? (
        <>
          <Block
            position={[DAY_X, 0.15, 1.3]}
            size={[1.2, 0.3, 0.5]}
            color={palette.yellow}
            highlighted={highlight.has('trim')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[DAY_X + 1.2, 0.15, 1.5]}
            size={[0.4, 0.3, 0.5]}
            color={palette.yellow}
            opacity={0.3}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* Double quotes (clear) fill the value in; single quotes (purple) keep $day as written */}
      {at >= 1 ? (
        <>
          <Block
            position={[QUOTES_X, 0.35, -0.6]}
            size={[1, 0.7, 0.7]}
            color={palette.slate}
            opacity={0.2}
            highlighted={highlight.has('double')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[QUOTES_X, 0.25, -0.6]}
            size={[0.4, 0.3, 0.4]}
            color={palette.teal}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[QUOTES_X, 0.35, 0.6]}
            size={[1, 0.7, 0.7]}
            color={palette.violet}
            opacity={0.35}
            highlighted={highlight.has('single')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[QUOTES_X, 0.25, 0.6]}
            size={[0.4, 0.3, 0.4]}
            color={palette.yellow}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* Splitting: unquoted, the name breaks at its space; quoted, it stays whole */}
      {at >= 2 ? (
        <>
          <Block
            position={[SPLIT_X - 0.45, 0.15, 0.8]}
            size={[0.7, 0.3, 0.5]}
            color={palette.pink}
            highlighted={highlight.has('split')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[SPLIT_X + 0.5, 0.15, 0.8]}
            size={[0.6, 0.3, 0.5]}
            color={palette.pink}
            highlighted={highlight.has('split')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[SPLIT_X, 0.15, -0.6]}
            size={[1.4, 0.3, 0.5]}
            color={palette.teal}
            highlighted={highlight.has('whole')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[SPLIT_X, 0.3, -0.6]}
            size={[1.6, 0.6, 0.7]}
            color={palette.slate}
            opacity={0.2}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* Command substitution: a command's output dropped into the lines box */}
      {at >= 3 ? (
        <Block
          position={[SUB_X, 0.3, -1]}
          size={[0.8, 0.6, 0.6]}
          color={palette.slate}
          highlighted={highlight.has('command')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      <Block
        position={[SUB_X, BOX / 2, 0.4]}
        size={[BOX, BOX, BOX]}
        color={palette.slate}
        opacity={0.25}
        highlighted={highlight.has('lines')}
        reducedMotion={reducedMotion}
      />
      {linesFilled ? (
        <Block
          position={[SUB_X, 0.3, 0.4]}
          size={[0.5, 0.4, 0.5]}
          color={palette.teal}
          highlighted={highlight.has('lines')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Arithmetic: a stack of pence, then pounds and the remainder */}
      {at >= 0 && !summed
        ? Array.from({ length: 5 }, (_, i) => (
            <Block
              key={`pence-${i}`}
              position={[SUM_X, 0.12 + i * 0.22, 0]}
              size={[0.5, 0.2, 0.5]}
              color={palette.yellow}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {summed ? (
        <>
          <Block
            position={[SUM_X - 0.2, 0.4, 0]}
            size={[0.8, 0.8, 0.8]}
            color={palette.orange}
            highlighted={highlight.has('pounds')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[SUM_X + 0.6, 0.12, 0]}
            size={[0.25, 0.25, 0.25]}
            color={palette.yellow}
            highlighted={highlight.has('pence')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* The report, once every value is in place */}
      {done
        ? Array.from({ length: 4 }, (_, i) => (
            <Block
              key={`report-${i}`}
              position={[0, 0.12 + (3 - i) * 0.26, 2]}
              size={[2.2, 0.2, 0.4]}
              color={palette.teal}
              highlighted={highlight.has('report')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
