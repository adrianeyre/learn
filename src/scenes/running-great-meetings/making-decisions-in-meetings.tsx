import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './making-decisions-in-meetings.meta';

/**
 * Running Great Meetings · Making Decisions in Meetings — five ways to decide as a row of blocks, each taller than
 * the last as more people share the decision: you alone (orange), after asking (yellow), majority vote (slate),
 * consent (teal) and consensus (pink). You choose consent, a proposal appears on it, the team shows Fist to Five as
 * bars, and Rosa's low score leads to an improved proposal.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const WAY_W = 1.2;
const WAY_D = 1;
const HIDDEN_Y = -0.8;

type Way = 'alone' | 'after-asking' | 'vote' | 'consent' | 'consensus';

/** The five ways to decide, left to right, with their height. */
const WAYS: { id: Way; x: number; height: number; color: string }[] = [
  { id: 'alone', x: -3.2, height: 0.3, color: palette.orange },
  { id: 'after-asking', x: -1.6, height: 0.5, color: palette.yellow },
  { id: 'vote', x: 0, height: 0.7, color: palette.slate },
  { id: 'consent', x: 1.6, height: 0.9, color: palette.teal },
  { id: 'consensus', x: 3.2, height: 1.1, color: palette.pink },
];

const CONSENT_X = 1.6;
const CONSENT_TOP = 0.9;

/** The team in front of the row, with their Fist to Five score (0–5). */
const TEAM: { id: string; x: number; score: number }[] = [
  { id: 'rosa', x: -0.2, score: 1 },
  { id: 'tomasz', x: 1.0, score: 5 },
  { id: 'alex', x: 2.2, score: 4 },
  { id: 'kwame', x: 3.4, score: 4 },
];

const TEAM_Z = 2.4;
const BAR_STEP = 0.25;

function yourPosition(stepId: string | null): Vec3 {
  const y = PERSON[1] / 2;
  switch (stepId) {
    case 'consent':
    case 'fist-to-five':
    case 'objections-are-information':
      return [CONSENT_X, y, 1.2];
    default:
      return [-2.4, y, 1.6];
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const proposal = stepId === 'consent' || stepId === 'fist-to-five' || stepId === 'objections-are-information';
  const hands = stepId === 'fist-to-five' || stepId === 'objections-are-information';
  const improved = stepId === 'objections-are-information';

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The five ways to decide */}
      {WAYS.map((way) => (
        <Block
          key={way.id}
          position={[way.x, way.height / 2, 0]}
          size={[WAY_W, way.height, WAY_D]}
          color={way.color}
          highlighted={highlight.has('ways') || highlight.has(way.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The proposal on the consent block */}
      <Block
        position={[CONSENT_X - 0.2, proposal ? CONSENT_TOP + 0.2 : HIDDEN_Y, 0]}
        size={[0.5, 0.4, 0.5]}
        color={palette.violet}
        highlighted={proposal && highlight.has('proposal')}
        reducedMotion={reducedMotion}
      />
      {/* The piece added after Rosa's objection */}
      <Block
        position={[CONSENT_X + 0.3, improved ? CONSENT_TOP + 0.15 : HIDDEN_Y, 0]}
        size={[0.4, 0.3, 0.4]}
        color={palette.yellow}
        highlighted={improved && highlight.has('proposal')}
        reducedMotion={reducedMotion}
      />

      {/* You */}
      <Block
        position={yourPosition(stepId)}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />

      {/* The team, each with a Fist to Five bar beside them */}
      {TEAM.map((person) => {
        const barHeight = Math.max(0.1, person.score * BAR_STEP);
        return (
          <group key={person.id}>
            <Block
              position={[person.x, PERSON[1] / 2, TEAM_Z]}
              size={PERSON}
              color={palette.slate}
              highlighted={highlight.has(person.id)}
              reducedMotion={reducedMotion}
            />
            <Block
              position={[person.x + 0.45, hands ? barHeight / 2 : HIDDEN_Y, TEAM_Z]}
              size={[0.2, barHeight, 0.2]}
              color={person.score <= 2 ? palette.orange : palette.teal}
              highlighted={hands && (highlight.has('hands') || highlight.has(person.id))}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
