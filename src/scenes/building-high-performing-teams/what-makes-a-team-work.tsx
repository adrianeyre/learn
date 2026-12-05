import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './what-makes-a-team-work.meta';

/**
 * Building High-Performing Teams · What Makes a Team Work — Hackman's five conditions as pillars behind the team.
 * The figures start scattered, then gather on one platform (a real team). Each Step raises the next pillar: a real
 * team (teal), a compelling direction (orange, with an arrow on the floor), the right structure (yellow), a supportive
 * setting (pink) and good coaching (violet, like you). At the end all five glow together.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const PLATFORM: Vec3 = [5.4, 0.2, 3];
const PILLAR_W = 0.8;
const PILLAR_H = 2.6;
const PILLAR_Z = -2.8;
const HIDDEN_Y = -1.6;

/** The pillars, left to right, in the order the Lesson raises them. */
const PILLARS = [
  { id: 'real-team', x: -3.2, color: palette.teal, from: 'a-real-team' },
  { id: 'direction', x: -1.6, color: palette.orange, from: 'a-compelling-direction' },
  { id: 'structure', x: 0, color: palette.yellow, from: 'the-right-structure' },
  { id: 'setting', x: 1.6, color: palette.pink, from: 'setting-and-coaching' },
  { id: 'coaching', x: 3.2, color: palette.violet, from: 'setting-and-coaching' },
] as const;

const ORDER = [
  'a-real-team',
  'a-compelling-direction',
  'the-right-structure',
  'setting-and-coaching',
  'what-google-found',
];

function reached(stepId: string | null, from: string): boolean {
  if (stepId === null) return false;
  const at = ORDER.indexOf(stepId);
  return at !== -1 && at >= ORDER.indexOf(from);
}

/** The team: where each person stands alone at first, and where they stand together on the platform. */
const PEOPLE: { id: string; apart: Vec3; together: Vec3; you?: boolean }[] = [
  { id: 'you', apart: [0, 0, 2.6], together: [0, 0, 0.8], you: true },
  { id: 'rosa', apart: [-4.2, 0, 1.4], together: [-1.8, 0, 0.2] },
  { id: 'kwame', apart: [4.4, 0, -0.6], together: [1.8, 0, 0.2] },
  { id: 'tomasz', apart: [-2.6, 0, 3.6], together: [-0.9, 0, -0.6] },
  { id: 'mei', apart: [2.8, 0, 3.4], together: [0.9, 0, -0.6] },
  { id: 'alex', apart: [-5, 0, -1], together: [-2.2, 0, 1] },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const gathered = reached(stepId, 'a-real-team');
  const arrow = reached(stepId, 'a-compelling-direction');
  const standY = (gathered ? PLATFORM[1] : 0) + PERSON[1] / 2;

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The platform: one team with a clear edge */}
      <Block
        position={[0, gathered ? PLATFORM[1] / 2 : -0.4, 0.2]}
        size={PLATFORM}
        color={palette.slate}
        opacity={0.55}
        highlighted={gathered && highlight.has('platform')}
        reducedMotion={reducedMotion}
      />

      {/* The team */}
      {PEOPLE.map((person) => {
        const [x, , z] = gathered ? person.together : person.apart;
        return (
          <Block
            key={person.id}
            position={[x, standY, z]}
            size={PERSON}
            color={person.you ? palette.violet : palette.slate}
            highlighted={highlight.has('team') || (person.you === true && highlight.has('you'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The five conditions */}
      {PILLARS.map((pillar) => {
        const up = reached(stepId, pillar.from);
        return (
          <Block
            key={pillar.id}
            position={[pillar.x, up ? PILLAR_H / 2 : HIDDEN_Y, PILLAR_Z]}
            size={[PILLAR_W, PILLAR_H, PILLAR_W]}
            color={pillar.color}
            highlighted={up && (highlight.has(pillar.id) || highlight.has('pillars'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The direction everyone shares: an arrow on the floor ahead of the team */}
      <Block
        position={[0, arrow ? 0.05 : -0.5, 3.2]}
        size={[3.2, 0.1, 0.4]}
        color={palette.orange}
        highlighted={arrow && highlight.has('arrow')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.85, arrow ? 0.05 : -0.5, 3.2]}
        size={[0.6, 0.1, 0.9]}
        color={palette.orange}
        highlighted={arrow && highlight.has('arrow')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
