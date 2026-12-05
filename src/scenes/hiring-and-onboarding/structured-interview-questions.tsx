import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './structured-interview-questions.meta';

/**
 * Hiring & Onboarding · Structured Interview Questions — one question becomes the same card in front of three
 * candidates, splits into a behavioural (violet) and a situational (pink) question, grows a four-block STAR answer
 * (teal), is scored on a five-step scale with anchors (yellow), and two questions to avoid (orange) fade out.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const QUESTION: Vec3 = [0.9, 0.7, 0.9];
const CARD: Vec3 = [0.35, 0.5, 0.12];
const HIDDEN_Y = -1;

const STEP_ORDER = [
  'why-structure-works',
  'behavioural-and-situational',
  'star-answers',
  'what-good-looks-like',
  'questions-to-avoid',
];

/** True once the clip has reached (or passed) the given Step. */
function reached(stepId: string | null, step: string): boolean {
  return stepId !== null && STEP_ORDER.indexOf(stepId) >= STEP_ORDER.indexOf(step);
}

const CANDIDATE_Z = [-1.6, 0, 1.6];
const CANDIDATE_X = 3.4;

/** Situation, Task, Action and Result, in a row from the behavioural question. */
const STAR_X = [-2.3, -1.5, -0.7, 0.1];
const STAR: Vec3 = [0.6, 0.4, 0.6];

/** The scoring scale: five steps, 1 to 5, rising left to right. */
const SCALE_X = [-2.2, -1.4, -0.6, 0.2, 1.0];
const SCALE_Z = 1.7;
const ANCHORS = [0, 2, 4];
const SCORE_X = 0.2; // above step 4

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const same = reached(stepId, 'why-structure-works');
  const split = reached(stepId, 'behavioural-and-situational');
  const star = reached(stepId, 'star-answers');
  const scale = reached(stepId, 'what-good-looks-like');
  const avoid = stepId === 'questions-to-avoid';

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The question: behavioural (violet), which moves aside when the situational one (pink) rises beside it */}
      <Block
        position={[-3.5, QUESTION[1] / 2, split ? -0.7 : 0]}
        size={QUESTION}
        color={palette.violet}
        highlighted={highlight.has('behavioural')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.5, split ? QUESTION[1] / 2 : HIDDEN_Y, 0.7]}
        size={QUESTION}
        color={palette.pink}
        highlighted={split && highlight.has('situational')}
        reducedMotion={reducedMotion}
      />

      {/* Three candidates, each with the same question card in front of them */}
      {CANDIDATE_Z.map((z) => (
        <group key={`candidate-${z}`}>
          <Block
            position={[CANDIDATE_X, PERSON[1] / 2, z]}
            size={PERSON}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[CANDIDATE_X - 0.8, same ? CARD[1] / 2 : HIDDEN_Y, z]}
            size={CARD}
            color={palette.violet}
            highlighted={same && highlight.has('same-question')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* The STAR answer: Situation, Task, Action, Result */}
      {STAR_X.map((x, i) => (
        <Block
          key={`star-${x}`}
          position={[x, star ? STAR[1] / 2 + (i === 2 ? 0.15 : 0) : HIDDEN_Y, -0.7]}
          size={i === 2 ? [STAR[0], STAR[1] + 0.3, STAR[2]] : STAR}
          color={palette.teal}
          highlighted={star && highlight.has('star')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The scoring scale, with anchors at 1, 3 and 5 */}
      {SCALE_X.map((x, i) => {
        const height = 0.2 * (i + 1);
        return (
          <Block
            key={`scale-${x}`}
            position={[x, scale ? height / 2 : HIDDEN_Y, SCALE_Z]}
            size={[0.7, height, 0.7]}
            color={palette.yellow}
            highlighted={scale && ANCHORS.includes(i) && highlight.has('anchors')}
            reducedMotion={reducedMotion}
          />
        );
      })}
      {/* This answer scores 4 */}
      <Block
        position={[SCORE_X, scale ? 0.8 + 0.15 : HIDDEN_Y, SCALE_Z]}
        size={[0.3, 0.3, 0.3]}
        color={palette.violet}
        highlighted={scale && highlight.has('score')}
        reducedMotion={reducedMotion}
      />

      {/* Questions to leave out: a brain-teaser and a personal question, faded */}
      {[-4.1, -3.1].map((x) => (
        <Block
          key={`avoid-${x}`}
          position={[x, avoid ? 0.3 : HIDDEN_Y, 2.6]}
          size={[0.6, 0.6, 0.6]}
          color={palette.orange}
          opacity={avoid ? 0.4 : 1}
          highlighted={avoid && highlight.has('avoid')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
