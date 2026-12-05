import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './formatting-and-linters.meta';

/**
 * Clean Code · Formatting & Linters — a file of code stands like a page, ten lines tall. The lines start jumbled
 * left and right in two clashing colours, with one far too long. Pink lint warnings appear in the left margin. A
 * violet pyproject.toml block sets a yellow line-length ruler. ruff format snaps the lines to one left edge and one
 * colour, splitting the long line into three. --fix and hand fixes clear the warnings until the last turns yellow
 * (noqa). Last, three gates in front of the page (editor, pre-commit, CI) light teal.
 */

const ORDER = [
  'style-arguments-cost-time',
  'formatter-vs-linter',
  'configure-ruff',
  'run-ruff-format',
  'fix-what-ruff-check-reports',
  'silence-a-rule-on-purpose',
  'run-it-everywhere',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const LEFT = -2.5;
const RULER_X = 2.6;
const ROW = 0.38;
const TOP = 4.0;

/**
 * The ten rows of the page. `messy` is where the line starts before formatting, `indent` where it starts after,
 * and `width` its length. Rows 4 and 5 are empty until ruff format splits the long line in row 3 across them.
 */
const LINES = [
  { messy: -2.2, indent: 0, width: 3.2, color: palette.orange },
  { messy: -2.8, indent: 0, width: 2.4, color: palette.violet },
  { messy: -2.0, indent: 0.4, width: 3.6, color: palette.orange },
  { messy: -2.6, indent: 0.4, width: 5.8, color: palette.violet },
  { messy: 0, indent: 0.8, width: 0, color: palette.slate },
  { messy: 0, indent: 0.8, width: 0, color: palette.slate },
  { messy: -1.9, indent: 0.4, width: 4.2, color: palette.orange },
  { messy: -2.4, indent: 0.4, width: 2.8, color: palette.violet },
  { messy: -2.1, indent: 0.8, width: 2.2, color: palette.orange },
  { messy: -2.7, indent: 0.4, width: 3.0, color: palette.violet },
] as const;

/** Formatted widths: the long line in row 3 becomes three shorter lines (rows 3, 4 and 5), all inside the ruler. */
const FORMATTED_WIDTH = [3.2, 2.4, 3.6, 2.6, 3.4, 1.2, 3.9, 2.8, 2.2, 3.0] as const;

/** Rows with a lint warning, and the Step at which each appears and goes. Row 8 is the bare except. */
const WARNINGS = [
  { row: 1, from: 'formatter-vs-linter', until: 'fix-what-ruff-check-reports' },
  { row: 8, from: 'formatter-vs-linter', until: null },
  { row: 9, from: 'formatter-vs-linter', until: 'fix-what-ruff-check-reports' },
  { row: 3, from: 'configure-ruff', until: 'run-ruff-format' },
  { row: 6, from: 'configure-ruff', until: 'run-ruff-format' },
  { row: 7, from: 'configure-ruff', until: 'fix-what-ruff-check-reports' },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const configured = reached(stepId, 'configure-ruff');
  const formatted = reached(stepId, 'run-ruff-format');
  const silenced = reached(stepId, 'silence-a-rule-on-purpose');
  const gated = reached(stepId, 'run-it-everywhere');

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The page the lines sit on */}
      <Block
        position={[0, TOP / 2 + 0.1, -0.2]}
        size={[6.6, TOP + 0.4, 0.1]}
        color={palette.floor}
        reducedMotion={reducedMotion}
      />

      {/* The ten lines of code */}
      {LINES.map((line, i) => {
        const width = formatted ? FORMATTED_WIDTH[i]! : line.width;
        const start = formatted ? LEFT + line.indent : line.messy;
        const shown = width > 0;
        return (
          <Block
            key={`line-${i}`}
            position={[start + width / 2, shown ? TOP - i * ROW : HIDDEN_Y, 0]}
            size={[Math.max(width, 0.2), 0.2, 0.12]}
            color={formatted ? palette.slate : line.color}
            highlighted={highlight.has('lines')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Lint warnings in the left margin */}
      {WARNINGS.map((warning) => {
        const shown = reached(stepId, warning.from) && (warning.until === null || !reached(stepId, warning.until));
        const isNoqa = warning.row === 8;
        return (
          <Block
            key={`warning-${warning.row}`}
            position={[-3.6, shown ? TOP - warning.row * ROW : HIDDEN_Y, 0]}
            size={[0.26, 0.26, 0.26]}
            color={isNoqa && silenced ? palette.yellow : palette.pink}
            highlighted={highlight.has('warnings') || (isNoqa && highlight.has('noqa'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* pyproject.toml, and the line-length ruler it sets */}
      <Block
        position={[4.4, configured ? 0.45 : HIDDEN_Y, 0.4]}
        size={[0.9, 0.9, 0.9]}
        color={palette.violet}
        highlighted={highlight.has('pyproject')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[RULER_X, configured ? TOP / 2 + 0.1 : HIDDEN_Y - 3, 0.1]}
        size={[0.06, TOP + 0.4, 0.06]}
        color={palette.yellow}
        highlighted={highlight.has('ruler')}
        reducedMotion={reducedMotion}
      />

      {/* Three gates in front of the page: the editor, a pre-commit hook and CI */}
      {[-2.4, 0, 2.4].map((x, g) => (
        <group key={`gate-${g}`}>
          <Block
            position={[x - 0.5, gated ? 0.5 : HIDDEN_Y, 2.4]}
            size={[0.15, 1, 0.15]}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[x + 0.5, gated ? 0.5 : HIDDEN_Y, 2.4]}
            size={[0.15, 1, 0.15]}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[x, gated ? 1.1 : HIDDEN_Y, 2.4]}
            size={[1.2, 0.2, 0.2]}
            color={palette.teal}
            highlighted={highlight.has('gates')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
