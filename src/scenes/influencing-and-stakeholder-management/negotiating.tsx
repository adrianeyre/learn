import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './negotiating.meta';

/**
 * Influencing & Stakeholder Management · Negotiating — the café (teal) and the milk supplier (orange) on either side
 * of a table. Their tall positions fade to show the interests beneath, the supplier comes round to the same side as the
 * café, options and a fair-standard ruler appear on the table, and each side's BATNA glows far off to the side.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const POSITION: Vec3 = [0.5, 1.8, 0.5];
const INTEREST: Vec3 = [0.35, 0.35, 0.35];
const OPTION: Vec3 = [0.35, 0.35, 0.35];
const TABLE_TOP = 0.7;
const HIDDEN_Y = -0.8;

const STEPS_ORDER = [
  'positions-and-interests',
  'people-and-problem',
  'options-for-mutual-gain',
  'fair-standards',
  'know-your-batna',
] as const;

function reached(stepId: string | null, step: (typeof STEPS_ORDER)[number]): boolean {
  if (stepId === null) return false;
  const at = STEPS_ORDER.indexOf(stepId as (typeof STEPS_ORDER)[number]);
  return at >= STEPS_ORDER.indexOf(step);
}

/** The café's two people and the supplier: facing each other at first, then side by side in front of the table. */
const PEOPLE: readonly { id: string; color: string; apart: Vec3; together: Vec3 }[] = [
  { id: 'you', color: palette.teal, apart: [-3, 0.75, -0.35], together: [-1.0, 0.75, 1.7] },
  { id: 'rosa', color: palette.teal, apart: [-3, 0.75, 0.35], together: [-0.35, 0.75, 1.7] },
  { id: 'supplier', color: palette.orange, apart: [3, 0.75, 0], together: [0.6, 0.75, 1.7] },
];

/** Each side's position, with the interests beneath it. */
const SIDES: readonly { id: string; color: string; x: number }[] = [
  { id: 'cafe', color: palette.teal, x: -1.8 },
  { id: 'supplier', color: palette.orange, x: 1.8 },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const interests = reached(stepId, 'positions-and-interests');
  const together = reached(stepId, 'people-and-problem');
  const options = reached(stepId, 'options-for-mutual-gain');
  const standard = reached(stepId, 'fair-standards');
  const batna = reached(stepId, 'know-your-batna');

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The table */}
      <Block
        position={[0, TABLE_TOP / 2, 0]}
        size={[2.4, TABLE_TOP, 1.6]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* The people: apart at first, then on the same side of the table */}
      {PEOPLE.map((person) => (
        <Block
          key={person.id}
          position={together ? person.together : person.apart}
          size={PERSON}
          color={person.color}
          highlighted={together && highlight.has('people')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Positions fade to glass once the interests beneath them show */}
      {SIDES.map((side) => (
        <Block
          key={`position-${side.id}`}
          position={[side.x, POSITION[1] / 2, -0.4]}
          size={POSITION}
          color={side.color}
          opacity={interests ? 0.3 : 1}
          highlighted={highlight.has('positions')}
          reducedMotion={reducedMotion}
        />
      ))}
      {SIDES.flatMap((side) =>
        [-0.3, 0.3].map((dz) => (
          <Block
            key={`interest-${side.id}-${dz}`}
            position={[side.x + (side.x < 0 ? -0.55 : 0.55), interests ? INTEREST[1] / 2 : HIDDEN_Y, -0.4 + dz]}
            size={INTEREST}
            color={side.color}
            highlighted={interests && highlight.has('interests')}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* The shared problem on the table */}
      <Block
        position={[0, together ? TABLE_TOP + 0.25 : HIDDEN_Y, 0.25]}
        size={[0.5, 0.5, 0.5]}
        color={palette.violet}
        highlighted={together && highlight.has('problem')}
        reducedMotion={reducedMotion}
      />

      {/* Options for mutual gain */}
      {[-0.7, 0, 0.7].map((x) => (
        <Block
          key={`option-${x}`}
          position={[x, options ? TABLE_TOP + OPTION[1] / 2 : HIDDEN_Y, -0.45]}
          size={OPTION}
          color={palette.violet}
          highlighted={options && highlight.has('options')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A fair standard: a ruler across the table */}
      <Block
        position={[0, standard ? TABLE_TOP + 0.04 : HIDDEN_Y, 0.65]}
        size={[2.2, 0.08, 0.14]}
        color={palette.yellow}
        highlighted={standard && highlight.has('standard')}
        reducedMotion={reducedMotion}
      />

      {/* Each side's BATNA, far off to the side */}
      <Block
        position={[-4.2, batna ? 0.35 : HIDDEN_Y, -2]}
        size={[0.7, 0.7, 0.7]}
        color={palette.teal}
        opacity={0.7}
        highlighted={batna && highlight.has('batna')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[4.2, batna ? 0.35 : HIDDEN_Y, -2]}
        size={[0.7, 0.7, 0.7]}
        color={palette.orange}
        opacity={0.7}
        highlighted={batna && highlight.has('batna')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
