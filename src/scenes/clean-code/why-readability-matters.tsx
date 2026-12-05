import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './why-readability-matters.meta';

/**
 * Clean Code · Why Readability Matters — a tangled function (eight uneven, jumbled lines on a slab) is read by an
 * orange "eye". A tall violet reading bar dwarfs a short yellow typing bar, and a stack of yellow hours grows beside
 * it. A teal light on a post shows the tests passing; a pink bug hides between two lines until it's lifted out. At
 * the end every line straightens into a neat violet row, the reading bar shrinks and the light stays on.
 */

const ORDER = [
  'read-more-than-written',
  'cost-of-hard-to-read',
  'what-readable-means',
  'build-the-practice-repo',
  'read-the-tangled-function',
  'bugs-hide-in-tangled-code',
  'green-while-you-clean',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const LINE_Z = (line: number): number => -2.2 + line * 0.55;

/** Each tangled line: its x offset, width and colour. */
const TANGLED: ReadonlyArray<{ x: number; width: number; color: string }> = [
  { x: -1.4, width: 3.6, color: palette.slate },
  { x: -0.6, width: 1.4, color: palette.orange },
  { x: -1.9, width: 2.6, color: palette.slate },
  { x: -0.2, width: 3.0, color: palette.pink },
  { x: -2.3, width: 1.2, color: palette.yellow },
  { x: -1.0, width: 3.4, color: palette.slate },
  { x: -0.4, width: 2.2, color: palette.orange },
  { x: -1.7, width: 2.8, color: palette.slate },
];

/** The same line, tidied: lined up on the left edge, in one colour. */
function tidyLine(line: number): { x: number; width: number; color: string } {
  const width = [3.2, 2.4, 2.8, 2.0, 2.6, 3.0, 2.2, 1.8][line] ?? 2;
  return { x: -3.2 + width / 2, width, color: palette.violet };
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const bars = reached(stepId, 'read-more-than-written');
  const hours = stepId === 'cost-of-hard-to-read';
  const preview = stepId === 'what-readable-means';
  const tests = reached(stepId, 'build-the-practice-repo');
  const reading = reached(stepId, 'read-the-tangled-function');
  const bugFound = reached(stepId, 'bugs-hide-in-tangled-code');
  const clean = stepId === 'green-while-you-clean';

  const eye: Vec3 = clean
    ? [-3.4, 0.7, LINE_Z(7)]
    : bugFound
      ? [0.6, 1.2, LINE_Z(3)]
      : reading
        ? [1.2, 0.7, LINE_Z(5)]
        : [-3.4, 0.7, LINE_Z(0)];

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The file the function lives in */}
      <Block position={[-1, 0.05, -0.3]} size={[5.6, 0.1, 5]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The eight lines of calc: tangled, then tidy */}
      {TANGLED.map((tangled, line) => {
        const tidy = clean || (preview && line < 3);
        const look = tidy ? tidyLine(line) : tangled;
        return (
          <Block
            key={`line-${line}`}
            position={[look.x, 0.22, LINE_Z(line)]}
            size={[look.width, 0.22, 0.34]}
            color={look.color}
            highlighted={highlight.has('code') || (line < 3 && highlight.has('code-top'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The bug hidden between two lines, lifted out once it's found */}
      <Block
        position={bugFound ? (clean ? [2.4, 0.3, 1.4] : [0.6, 0.9, LINE_Z(3) + 0.27]) : [0.6, 0.12, LINE_Z(3) + 0.27]}
        size={[0.22, 0.16, 0.16]}
        color={palette.pink}
        highlighted={highlight.has('bug')}
        reducedMotion={reducedMotion}
      />

      {/* The reader's eye */}
      <Block
        position={stepId === null ? [-3.4, HIDDEN_Y, 0] : eye}
        size={[0.3, 0.3, 0.3]}
        color={palette.orange}
        highlighted={highlight.has('eye')}
        reducedMotion={reducedMotion}
      />

      {/* Time spent reading (violet) and typing (yellow) */}
      <Block
        position={[3.2, bars ? (clean ? 0.6 : 1.6) : HIDDEN_Y, -1]}
        size={[0.7, clean ? 1.2 : 3.2, 0.7]}
        color={palette.violet}
        highlighted={highlight.has('reading-bar')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[4.2, bars ? 0.15 : HIDDEN_Y, -1]}
        size={[0.7, 0.3, 0.7]}
        color={palette.yellow}
        highlighted={highlight.has('typing-bar')}
        reducedMotion={reducedMotion}
      />

      {/* Hours piling up on every change */}
      {Array.from({ length: 6 }, (_, i) => (
        <Block
          key={`hour-${i}`}
          position={[3.7, hours ? 0.2 + i * 0.42 : HIDDEN_Y, 0.6]}
          size={[0.5, 0.36, 0.5]}
          color={palette.yellow}
          highlighted={highlight.has('hours')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The tests: a post with a teal light on top */}
      <Block
        position={[-4.6, tests ? 0.6 : HIDDEN_Y, 1.6]}
        size={[0.3, 1.2, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-4.6, tests ? 1.45 : HIDDEN_Y, 1.6]}
        size={[0.55, 0.45, 0.55]}
        color={palette.teal}
        highlighted={highlight.has('tests')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
