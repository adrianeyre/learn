import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './a-vision-people-can-picture.meta';

/**
 * Setting Direction · A Vision People Can Picture — Collins and Porras's vision framework: the core ideology as a
 * teal base (core purpose) holding three yellow pillars (core values) that stay the same, and the envisioned future
 * as an orange picture board (the vivid description) beside a tall pink block (the bold goal) at the back. A grey
 * chalkboard on the side is Martin's slogan.
 */

const PERSON: Vec3 = [0.4, 1.3, 0.4];
const HIDDEN_Y = -2;

type StepId =
  'what-a-vision-is' | 'core-and-future' | 'the-core-that-stays' | 'picturing-the-future' | 'vision-or-slogan';

/** The three core values, left to right: proper coffee made with care, everyone's welcome, we know your name. */
const VALUES = [-1.6, 0, 1.6];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId as StepId | null;
  const slogan = step === 'what-a-vision-is' || step === 'vision-or-slogan';
  const picture = step !== null;
  const model = step !== null && step !== 'what-a-vision-is';
  const core = highlight.has('core');
  const future = highlight.has('future');

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* Core ideology: the core purpose as a base, and the core values standing on it */}
      <Block
        position={[0, model ? 0.15 : HIDDEN_Y, 0.8]}
        size={[5, 0.3, 1.8]}
        color={palette.teal}
        highlighted={model && (core || highlight.has('purpose'))}
        reducedMotion={reducedMotion}
      />
      {VALUES.map((x, i) => (
        <Block
          key={`value-${i}`}
          position={[x, model ? 0.9 : HIDDEN_Y, 0.8]}
          size={[0.8, 1.2, 0.8]}
          color={palette.yellow}
          highlighted={model && (core || highlight.has('values'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Envisioned future: the vivid description as a picture board, and the bold goal beside it */}
      <Block
        position={[-0.4, picture ? 1.5 : HIDDEN_Y, -2.4]}
        size={[4, 2.4, 0.15]}
        color={palette.orange}
        highlighted={picture && (future || highlight.has('picture'))}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[2.6, model ? 1.6 : HIDDEN_Y, -2.4]}
        size={[0.8, 3.2, 0.8]}
        color={palette.pink}
        highlighted={model && (future || highlight.has('goal'))}
        reducedMotion={reducedMotion}
      />

      {/* Martin's slogan on a chalkboard */}
      <Block
        position={[-4.4, slogan ? 0.9 : HIDDEN_Y, 0.4]}
        size={[1.4, 1.8, 0.12]}
        color={palette.slate}
        highlighted={slogan && highlight.has('slogan')}
        reducedMotion={reducedMotion}
      />

      {/* You and Rosa */}
      <Block
        position={[-0.5, PERSON[1] / 2, 3.4]}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.5, PERSON[1] / 2, 3.4]}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('rosa')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
