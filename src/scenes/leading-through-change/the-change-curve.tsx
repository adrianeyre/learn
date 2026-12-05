import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './the-change-curve.meta';

/**
 * Leading Through Change · The Change Curve — nine columns whose heights dip and rise like a curve of mood over time.
 * They take on four colours for the four stages, a "what helps" block floats above each stage, Kwame and Mei stand at
 * different points, and finally the columns turn see-through as people move back and forth.
 */

const PERSON: Vec3 = [0.4, 1.2, 0.4];
const COLUMN_W = 0.8;
const HIDDEN_Y = -3;

/** Heights along the curve, left to right: a dip, a low point and a climb. */
const HEIGHTS = [2.2, 1.7, 1.2, 0.8, 0.6, 0.9, 1.4, 2.0, 2.5];
const xFor = (i: number) => (i - 4) * 0.95;

/** Which stage each column belongs to. */
const STAGE_COLOURS = [
  palette.pink,
  palette.pink,
  palette.orange,
  palette.orange,
  palette.yellow,
  palette.yellow,
  palette.yellow,
  palette.teal,
  palette.teal,
];

/** A "what helps" block above the middle of each stage. */
const HELP_AT = [0.5, 2.5, 5, 7.5];

function standOn(i: number, z: number): Vec3 {
  return [xFor(i), (HEIGHTS[i] ?? 0) + PERSON[1] / 2, z];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const curveShown = stepId !== null;
  const coloured = curveShown && stepId !== 'where-the-curve-comes-from';
  const helpShown = stepId === 'what-helps-along-the-way';
  const peopleShown = stepId === 'different-speeds' || stepId === 'use-it-with-care';
  const sketch = stepId === 'use-it-with-care';

  const kwame = sketch ? standOn(6, 0) : standOn(8, 0);
  const mei = sketch ? standOn(5, 0) : standOn(4, 0);

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The curve: columns whose tops trace the dip and the climb */}
      {HEIGHTS.map((h, i) => (
        <Block
          key={`column-${i}`}
          position={[xFor(i), curveShown ? h / 2 : HIDDEN_Y, 0]}
          size={[COLUMN_W, h, COLUMN_W]}
          color={coloured ? (STAGE_COLOURS[i] ?? palette.slate) : palette.slate}
          opacity={sketch ? 0.45 : 1}
          highlighted={curveShown && highlight.has('curve')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* What helps at each stage */}
      {HELP_AT.map((at) => (
        <Block
          key={`help-${at}`}
          position={[(at - 4) * 0.95, helpShown ? 3.4 : HIDDEN_Y, 0]}
          size={[0.4, 0.4, 0.4]}
          color={palette.violet}
          highlighted={helpShown && highlight.has('help')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Kwame and Mei, at different points on the curve */}
      <Block
        position={peopleShown ? kwame : [xFor(8), HIDDEN_Y, 0]}
        size={PERSON}
        color={palette.slate}
        highlighted={peopleShown && highlight.has('people')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={peopleShown ? mei : [xFor(4), HIDDEN_Y, 0]}
        size={PERSON}
        color={palette.slate}
        highlighted={peopleShown && highlight.has('people')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
