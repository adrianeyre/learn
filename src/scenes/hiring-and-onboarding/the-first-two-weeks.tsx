import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './the-first-two-weeks.meta';

/**
 * Hiring & Onboarding · The First Two Weeks — Talya Bauer's four Cs as a tower of four slabs: compliance (teal),
 * clarification (yellow), culture (pink) and connection (violet). Each C is lit in turn, Mei the buddy joins Sam,
 * and the fortnight's three stages appear in front, each mixing all four colours.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const SLAB: Vec3 = [2.4, 0.55, 2.4];
const GAP = 0.05;
const HIDDEN_Y = -1;

/** The four Cs, bottom to top, with the Step that lights each one. */
const CS = [
  { id: 'compliance', color: palette.teal },
  { id: 'clarification', color: palette.yellow },
  { id: 'culture', color: palette.pink },
  { id: 'connection', color: palette.violet },
] as const;

const C_STEPS: readonly string[] = ['compliance', 'clarification', 'culture', 'connection-and-a-buddy'];

const SAM: Vec3 = [2.2, PERSON[1] / 2, 0.4];
const MEI_SHOWN: Vec3 = [2.9, PERSON[1] / 2, 0.4];
const MEI_HIDDEN: Vec3 = [2.9, -PERSON[1], 0.4];

/** The fortnight: first Sunday, the week between and the second Sunday, each a stack of four small blocks. */
const FORTNIGHT_X = [-1.6, 0, 1.6];
const PIECE: Vec3 = [0.5, 0.18, 0.5];
const FORTNIGHT_Z = 2.6;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const built = stepId !== null;
  const focused = stepId !== null && C_STEPS.includes(stepId);
  const mei = stepId === 'connection-and-a-buddy' || stepId === 'planning-the-fortnight';
  const fortnight = stepId === 'planning-the-fortnight';

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The tower of four Cs. When one C is the focus, the others go see-through. */}
      {CS.map((c, i) => {
        const lit = highlight.has('cs') || highlight.has(c.id);
        const y = SLAB[1] / 2 + i * (SLAB[1] + GAP);
        return (
          <Block
            key={c.id}
            position={[0, built ? y : HIDDEN_Y - i, 0]}
            size={SLAB}
            color={c.color}
            opacity={focused && !highlight.has(c.id) ? 0.3 : 1}
            highlighted={built && lit}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Sam, and Mei her buddy */}
      <Block position={SAM} size={PERSON} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={mei ? MEI_SHOWN : MEI_HIDDEN}
        size={PERSON}
        color={palette.slate}
        highlighted={mei && highlight.has('mei')}
        reducedMotion={reducedMotion}
      />

      {/* The fortnight: a little of every C at each stage */}
      {FORTNIGHT_X.map((x) =>
        CS.map((c, i) => (
          <Block
            key={`fortnight-${x}-${c.id}`}
            position={[x, fortnight ? PIECE[1] / 2 + i * (PIECE[1] + 0.02) : HIDDEN_Y, FORTNIGHT_Z]}
            size={PIECE}
            color={c.color}
            highlighted={fortnight && highlight.has('fortnight')}
            reducedMotion={reducedMotion}
          />
        )),
      )}
    </>
  );
}

export default defineScene({ ...meta, Model });
