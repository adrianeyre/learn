import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './building-team-resilience.meta';

/**
 * Wellbeing & Resilience · Building Team Resilience — minimise, manage and mend as three floor zones in a row: teal
 * (before), orange (during) and violet (after). The four-person team moves from zone to zone: plans appear in
 * minimise, a tall pink block of pressure rises behind manage, a lesson appears in mend, and finally a path along the
 * back carries the lesson into the next round of minimising.
 */

const PERSON: Vec3 = [0.4, 1.4, 0.4];
const ZONE: Vec3 = [3, 0.12, 3];
const HIDDEN_Y = -0.9;
const STAND_Y = ZONE[1] + PERSON[1] / 2;

const ZONES = [
  { id: 'minimise', x: -3.5, color: palette.teal },
  { id: 'manage', x: 0, color: palette.orange },
  { id: 'mend', x: 3.5, color: palette.violet },
] as const;

/** Where the team stands in each Step: the zone's centre, and how far apart. */
function teamPlace(stepId: string | null): { x: number; spread: number } {
  switch (stepId) {
    case 'minimise':
    case 'making-it-a-habit':
      return { x: -3.5, spread: 0.6 };
    case 'manage':
      return { x: 0, spread: 0.5 };
    case 'mend':
      return { x: 3.5, spread: 0.85 };
    default:
      return { x: 0, spread: 0.6 };
  }
}

/** Offsets for the four people (Rosa, Tomasz, Alex and Mei) around the team's centre. */
const OFFSETS: [number, number][] = [
  [-1, -0.5],
  [1, -0.5],
  [-1, 0.6],
  [1, 0.6],
];

const PLAN: Vec3 = [0.45, 0.3, 0.45];
const PLANS_X = [-4.5, -3.5, -2.5];
const PLAN_Z = -1.1;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const team = teamPlace(stepId);
  const plans = stepId === 'minimise' || stepId === 'making-it-a-habit';
  const pressure = stepId === 'manage';
  const lesson = stepId === 'mend' || stepId === 'making-it-a-habit';
  const loop = stepId === 'making-it-a-habit';
  const lessonPosition: Vec3 = loop ? [-3.5, ZONE[1] + PLAN[1] / 2, 1.1] : [3.5, ZONE[1] + PLAN[1] / 2, -1.1];

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The three zones: minimise, manage and mend */}
      {ZONES.map((zone) => (
        <Block
          key={zone.id}
          position={[zone.x, ZONE[1] / 2, 0]}
          size={ZONE}
          color={zone.color}
          highlighted={highlight.has('zones')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The team */}
      {OFFSETS.map(([dx, dz], i) => (
        <Block
          key={`person-${i}`}
          position={[team.x + dx * team.spread, STAND_Y, dz * team.spread * 1.4]}
          size={PERSON}
          color={palette.slate}
          highlighted={highlight.has('team')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Minimise: plans made before the pressure */}
      {PLANS_X.map((x) => (
        <Block
          key={`plan-${x}`}
          position={[x, plans ? ZONE[1] + PLAN[1] / 2 : HIDDEN_Y, PLAN_Z]}
          size={PLAN}
          color={palette.yellow}
          highlighted={plans && highlight.has('plans')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Manage: the pressure of the rush */}
      <Block
        position={[0, pressure ? 1.25 : -1.6, -2.2]}
        size={[2.6, 2.5, 0.5]}
        color={palette.pink}
        highlighted={pressure && highlight.has('pressure')}
        reducedMotion={reducedMotion}
      />

      {/* Mend: what the team learnt, which travels back to minimise */}
      <Block
        position={lesson ? lessonPosition : [3.5, HIDDEN_Y, -1.1]}
        size={PLAN}
        color={palette.yellow}
        highlighted={lesson && highlight.has('lesson')}
        reducedMotion={reducedMotion}
      />

      {/* The loop back: a thin path along the back from mend to minimise */}
      {[2.4, 1.2, 0, -1.2, -2.4].map((x) => (
        <Block
          key={`loop-${x}`}
          position={[x, loop ? 0.05 : HIDDEN_Y, -2.4]}
          size={[0.9, 0.1, 0.3]}
          color={palette.violet}
          highlighted={loop && highlight.has('loop')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
