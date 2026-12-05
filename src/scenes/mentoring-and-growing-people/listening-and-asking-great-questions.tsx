import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './listening-and-asking-great-questions.meta';

/**
 * Mentoring & Growing People · Listening and Asking Great Questions — three nested rings of listening: the orange
 * centre (listening to yourself), the yellow ring (their words) and the teal outer ring (the whole person). You move
 * outwards as the Lesson goes, reflecting back, asking an open question, staying quiet, and holding back your advice
 * until Kwame finds his own idea.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const HIDDEN_Y = -0.6;

/** The rings as flat square frames, centre first. Each is drawn as four thin sides at its half-width. */
const RINGS = [
  { id: 'centre', half: 0.9, color: palette.orange },
  { id: 'words', half: 2.0, color: palette.yellow },
  { id: 'whole-person', half: 3.1, color: palette.teal },
] as const;

const SIDE = 0.5;
const THICK = 0.1;

function sides(half: number): { position: Vec3; size: Vec3 }[] {
  const long = half * 2 + SIDE;
  return [
    { position: [0, THICK / 2, -half], size: [long, THICK, SIDE] },
    { position: [0, THICK / 2, half], size: [long, THICK, SIDE] },
    { position: [-half, THICK / 2, 0], size: [SIDE, THICK, long - SIDE * 2] },
    { position: [half, THICK / 2, 0], size: [SIDE, THICK, long - SIDE * 2] },
  ];
}

const STAND_Y = THICK + PERSON[1] / 2;
const KWAME: Vec3 = [3.1, STAND_Y, 0];

/** Where you stand: the centre, the yellow ring, or out on the teal ring beside Kwame. */
function you(stepId: string | null): Vec3 {
  switch (stepId) {
    case 'active-listening':
    case 'open-closed-and-leading-questions':
      return [-2.0, STAND_Y, 0];
    case 'using-silence':
    case 'holding-back-advice':
      return [1.2, STAND_Y, 3.1];
    default:
      return [0, STAND_Y, 0];
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const echo = stepId === 'active-listening';
  const questions = stepId === 'open-closed-and-leading-questions';
  const advice = stepId === 'holding-back-advice';
  const at = you(stepId);

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The three rings of listening */}
      {RINGS.map((ring) =>
        sides(ring.half).map((side, i) => (
          <Block
            key={`${ring.id}-${i}`}
            position={side.position}
            size={side.size}
            color={ring.color}
            highlighted={highlight.has('rings') || (ring.id === 'whole-person' && highlight.has('outer-ring'))}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* You and Kwame */}
      <Block
        position={at}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />
      <Block position={KWAME} size={PERSON} color={palette.slate} reducedMotion={reducedMotion} />

      {/* Reflecting back: what he said, and what you heard */}
      {[0.35, -0.35].map((z, i) => (
        <Block
          key={`echo-${i}`}
          position={[i === 0 ? 1.4 : -0.4, echo ? 1.4 : HIDDEN_Y, z]}
          size={[0.3, 0.3, 0.3]}
          color={palette.teal}
          highlighted={echo && highlight.has('echo')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Questions: open (large, teal), closed (small, grey) and leading (faded pink) */}
      <Block
        position={[0.5, questions ? 1.6 : HIDDEN_Y, 0.9]}
        size={[0.55, 0.55, 0.55]}
        color={palette.teal}
        highlighted={questions && highlight.has('open-question')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.5, questions ? 1.5 : HIDDEN_Y, -0.2]}
        size={[0.3, 0.3, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.5, questions ? 1.5 : HIDDEN_Y, -1.1]}
        size={[0.4, 0.4, 0.4]}
        color={palette.pink}
        opacity={0.35}
        reducedMotion={reducedMotion}
      />

      {/* Your advice, held back, and Kwame's own idea */}
      <Block
        position={[at[0] - 0.6, advice ? 0.3 : HIDDEN_Y, at[2] + 0.4]}
        size={[0.4, 0.4, 0.4]}
        color={palette.orange}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[3.1, advice ? 0.3 : HIDDEN_Y, 0.8]}
        size={[0.5, 0.5, 0.5]}
        color={palette.teal}
        highlighted={advice && highlight.has('his-idea')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
