import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './who-decides.meta';

/**
 * Making Good Decisions · Who Decides? — three people each holding a decision when roles are unclear, a row of five
 * Vroom–Yetton styles rising from deciding alone to deciding together, then DACI as four stacked steps (Informed,
 * Contributors, Driver, Approver) with the team placed on them for the app rewrite, and a written note of the roles.
 */

const PERSON: Vec3 = [0.4, 1.3, 0.4];
const HIDDEN_Y = -1.5;

/** DACI steps, bottom to top: width and the height of each step's top. */
const LAYERS = [
  { id: 'informed', width: 5, height: 0.2, color: palette.slate },
  { id: 'contributors', width: 3.6, height: 0.2, color: palette.yellow },
  { id: 'driver', width: 2.2, height: 0.2, color: palette.teal },
  { id: 'approver', width: 0.9, height: 0.2, color: palette.orange },
] as const;

/** The top of layer i, from the floor. */
function topOf(i: number): number {
  return LAYERS.slice(0, i + 1).reduce((sum, l) => sum + l.height, 0);
}

type PersonId = 'you' | 'kwame' | 'rosa' | 'tomasz' | 'martin' | 'mei' | 'alex';

/** Where each person stands before roles are agreed (to the side) and on the DACI steps. */
const PEOPLE: { id: PersonId; color: string; waiting: [number, number]; layer: number; on: [number, number] }[] = [
  { id: 'you', color: palette.violet, waiting: [-4.6, 1.6], layer: 3, on: [0, 0] },
  { id: 'kwame', color: palette.slate, waiting: [-5.2, 0.6], layer: 2, on: [0.75, 0.75] },
  { id: 'rosa', color: palette.slate, waiting: [-4.6, -0.4], layer: 1, on: [-1.45, 1.45] },
  { id: 'tomasz', color: palette.slate, waiting: [-5.2, -1.4], layer: 1, on: [1.45, 1.45] },
  { id: 'martin', color: palette.slate, waiting: [4.6, 1.6], layer: 0, on: [-2.2, 2.2] },
  { id: 'mei', color: palette.slate, waiting: [5.2, 0.6], layer: 0, on: [0, 2.2] },
  { id: 'alex', color: palette.slate, waiting: [4.6, -0.4], layer: 0, on: [2.2, 2.2] },
];

/** The five Vroom–Yetton styles, left to right; the fourth (consult as a group) is chosen for the app. */
const STYLES = [0.3, 0.5, 0.7, 0.9, 1.1];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const claims = stepId === 'cost-of-unclear';
  const styles = stepId === 'how-much-to-involve';
  const daci = stepId === 'daci' || stepId === 'setting-out-daci' || stepId === 'agree-it-first';
  const placed = stepId === 'setting-out-daci' || stepId === 'agree-it-first';
  const note = stepId === 'agree-it-first';

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* DACI steps */}
      {LAYERS.map((layer, i) => (
        <Block
          key={layer.id}
          position={[0, daci ? topOf(i) - layer.height / 2 : HIDDEN_Y, 0]}
          size={[layer.width, layer.height, layer.width]}
          color={layer.color}
          highlighted={daci && highlight.has(layer.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Vroom–Yetton styles at the back */}
      {STYLES.map((height, i) => (
        <Block
          key={`style-${i}`}
          position={[-3 + i * 1.5, styles ? height / 2 : HIDDEN_Y, -3]}
          size={[1, height, 0.8]}
          color={i === 3 ? palette.teal : palette.slate}
          highlighted={styles && highlight.has('styles') && i === 3}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The team: waiting to the side, then on their DACI step */}
      {PEOPLE.map((person) => {
        const position: Vec3 = placed
          ? [person.on[0], topOf(person.layer) + PERSON[1] / 2, person.on[1]]
          : [person.waiting[0], PERSON[1] / 2, person.waiting[1]];
        return (
          <Block
            key={person.id}
            position={position}
            size={PERSON}
            color={person.color}
            highlighted={highlight.has(person.id)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Unclear roles: three people each holding the same decision */}
      {(['you', 'rosa', 'martin'] as const).map((id) => {
        const person = PEOPLE.find((p) => p.id === id)!;
        const x = person.waiting[0] + (person.waiting[0] < 0 ? 0.7 : -0.7);
        return (
          <Block
            key={`claim-${id}`}
            position={[x, claims ? 0.25 : HIDDEN_Y, person.waiting[1]]}
            size={[0.4, 0.4, 0.4]}
            color={palette.violet}
            highlighted={claims && highlight.has('claims')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The written roles, agreed before the arguing starts */}
      <Block
        position={[0, note ? 0.05 : HIDDEN_Y, 3.6]}
        size={[1.4, 0.08, 1]}
        color={palette.violet}
        highlighted={note && highlight.has('note')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
