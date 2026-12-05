import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './making-the-decision.meta';

/**
 * Hiring & Onboarding · Making the Decision — the scorecard as a 3×3 grid on the floor (criteria in rows,
 * candidates in columns). Noise shows as scattered markers, three people fill their own small scorecards, the
 * bars rise on the big grid, one row is discussed, the "vibe" fades, and Sam's column is chosen.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const HIDDEN_Y = -1;
const TILE: Vec3 = [1.3, 0.06, 1.0];
const BAR_W = 0.5;
const UNIT = 0.25;

const STEP_ORDER = [
  'noise-in-hiring',
  'score-alone-first',
  'the-scorecard',
  'discuss-the-evidence',
  'beyond-the-vibe',
  'deciding',
];

function reached(stepId: string | null, step: string): boolean {
  return stepId !== null && STEP_ORDER.indexOf(stepId) >= STEP_ORDER.indexOf(step);
}

/** Candidates left to right: Sam, Candidate B, Candidate C. */
const COLUMN_X = [-1.5, 0, 1.5];
/** Criteria back to front: reliable on Sundays, friendly with customers, calm in a rush. */
const ROW_Z = [-1.1, 0, 1.1];
const RUSH_ROW = 2;
/** Scores, by candidate then criterion. */
const SCORES = [
  [5, 4, 5],
  [3, 4, 2],
  [3, 3, 3],
];

const JUDGE_X = [-2, 0, 2];
const JUDGE_Z = -3.2;
const OWN_CARD_Z = -2.4;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const noise = stepId === 'noise-in-hiring';
  const alone = stepId === 'score-alone-first';
  const filled = reached(stepId, 'the-scorecard');
  const vibe = stepId === 'beyond-the-vibe';
  const deciding = stepId === 'deciding';

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The scorecard grid */}
      {COLUMN_X.map((x) =>
        ROW_Z.map((z) => (
          <Block
            key={`tile-${x}-${z}`}
            position={[x, TILE[1] / 2, z]}
            size={TILE}
            color={palette.yellow}
            highlighted={filled && highlight.has('grid')}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* A bar in every square, its height the score */}
      {COLUMN_X.map((x, c) =>
        ROW_Z.map((z, r) => {
          const height = (SCORES[c]?.[r] ?? 0) * UNIT;
          const isSam = c === 0;
          return (
            <Block
              key={`bar-${x}-${z}`}
              position={[x, filled ? TILE[1] + height / 2 : HIDDEN_Y, z]}
              size={[BAR_W, height, BAR_W]}
              color={palette.teal}
              opacity={deciding && !isSam ? 0.35 : 1}
              highlighted={
                filled && ((r === RUSH_ROW && highlight.has('rush-row')) || (isSam && deciding && highlight.has('sam')))
              }
              reducedMotion={reducedMotion}
            />
          );
        }),
      )}

      {/* Noise: three people's scores for the same answer, scattered */}
      {[
        { x: -0.35, y: 0.5 },
        { x: 0, y: 1.3 },
        { x: 0.35, y: 0.85 },
      ].map((marker) => (
        <Block
          key={`noise-${marker.x}`}
          position={[marker.x, noise ? marker.y : HIDDEN_Y, 0]}
          size={[0.25, 0.25, 0.25]}
          color={palette.orange}
          highlighted={noise && highlight.has('noise')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* You, Tomasz and Rosa, each with their own small scorecard */}
      {JUDGE_X.map((x) => (
        <group key={`judge-${x}`}>
          <Block
            position={[x, PERSON[1] / 2, JUDGE_Z]}
            size={PERSON}
            color={palette.slate}
            highlighted={alone && highlight.has('judges')}
            reducedMotion={reducedMotion}
          />
          {[-0.3, 0, 0.3].map((dx, i) => (
            <Block
              key={`own-${dx}`}
              position={[x + dx, alone ? 0.15 + i * 0.05 : HIDDEN_Y, OWN_CARD_Z]}
              size={[0.2, 0.3 + i * 0.1, 0.2]}
              color={palette.teal}
              highlighted={alone && highlight.has('own-cards')}
              reducedMotion={reducedMotion}
            />
          ))}
        </group>
      ))}

      {/* The great vibe: a cloud above Candidate B that fades */}
      <Block
        position={[COLUMN_X[1] ?? 0, vibe ? 2.2 : HIDDEN_Y, 0]}
        size={[1.1, 0.5, 0.8]}
        color={palette.orange}
        opacity={vibe ? 0.4 : 1}
        highlighted={vibe && highlight.has('vibe')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
