import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './mapping-your-stakeholders.meta';

/**
 * Influencing & Stakeholder Management · Mapping Your Stakeholders — a power/interest grid of four floor squares:
 * power rises towards the back, interest rises to the right. The stakeholders for the café's catering orders start
 * in a loose group, walk to their squares, each square gets a plan marker, and Rosa moves when her interest jumps.
 */

const TILE: Vec3 = [2.4, 0.1, 2.4];
const PERSON: Vec3 = [0.35, 0.9, 0.35];
const PLAN: Vec3 = [0.3, 0.3, 0.3];
const ON_TILE = 0.1 + PERSON[1] / 2;
const HIDDEN_Y = -0.7;

type TileId = 'manage-closely' | 'keep-satisfied' | 'keep-informed' | 'monitor';

/** Back row is high power; right column is high interest. */
const TILES: readonly { id: TileId; color: string; at: [number, number] }[] = [
  { id: 'manage-closely', color: palette.orange, at: [1.3, -1.3] },
  { id: 'keep-satisfied', color: palette.yellow, at: [-1.3, -1.3] },
  { id: 'keep-informed', color: palette.teal, at: [1.3, 1.3] },
  { id: 'monitor', color: palette.slate, at: [-1.3, 1.3] },
];

interface Person {
  id: string;
  /** In the loose group beside the grid, before mapping. */
  group: [number, number];
  /** In their square once mapped. */
  mapped: [number, number];
  /** Where they move to when the map changes, if they move. */
  moved?: [number, number];
}

const PEOPLE: readonly Person[] = [
  { id: 'martin', group: [-5.0, -0.5], mapped: [1.8, -1.8] },
  { id: 'rosa', group: [-4.5, -0.5], mapped: [-0.8, -0.8], moved: [0.8, -0.8] },
  { id: 'milk-supplier', group: [-4.0, -0.5], mapped: [-1.8, -1.8] },
  { id: 'tomasz', group: [-5.0, 0.2], mapped: [0.8, 0.9] },
  { id: 'regulars', group: [-4.5, 0.2], mapped: [1.8, 0.9] },
  { id: 'office-managers', group: [-4.0, 0.2], mapped: [1.3, 1.8] },
  { id: 'passers-by', group: [-4.5, 0.9], mapped: [-1.3, 1.3] },
];

const STEPS_ORDER = [
  'who-are-your-stakeholders',
  'power-and-interest',
  'four-ways-to-involve',
  'plan-for-each',
  'maps-change',
] as const;

function reached(stepId: string | null, step: (typeof STEPS_ORDER)[number]): boolean {
  if (stepId === null) return false;
  const at = STEPS_ORDER.indexOf(stepId as (typeof STEPS_ORDER)[number]);
  return at >= STEPS_ORDER.indexOf(step);
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const gridShown = reached(stepId, 'power-and-interest');
  const plans = reached(stepId, 'plan-for-each');
  const changed = reached(stepId, 'maps-change');

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The four squares of the grid */}
      {TILES.map((tile) => (
        <Block
          key={tile.id}
          position={[tile.at[0], gridShown ? 0.05 : HIDDEN_Y, tile.at[1]]}
          size={TILE}
          color={tile.color}
          highlighted={gridShown && highlight.has('tiles')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The axes: power runs front to back on the left, interest runs left to right along the front */}
      <Block
        position={[-2.85, gridShown ? 0.08 : HIDDEN_Y, 0]}
        size={[0.15, 0.15, 5.2]}
        color={palette.violet}
        highlighted={gridShown && highlight.has('axes')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, gridShown ? 0.08 : HIDDEN_Y, 2.85]}
        size={[5.2, 0.15, 0.15]}
        color={palette.violet}
        highlighted={gridShown && highlight.has('axes')}
        reducedMotion={reducedMotion}
      />

      {/* The stakeholders: a loose group at first, then each in their square; Rosa moves when the map changes */}
      {PEOPLE.map((person) => {
        const [x, z] = changed && person.moved ? person.moved : gridShown ? person.mapped : person.group;
        return (
          <Block
            key={person.id}
            position={[x, gridShown ? ON_TILE : PERSON[1] / 2, z]}
            size={PERSON}
            color={palette.violet}
            highlighted={highlight.has('stakeholders') || (person.id === 'rosa' && highlight.has('rosa'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* A plan marker in each square */}
      {TILES.map((tile) => (
        <Block
          key={`plan-${tile.id}`}
          position={[tile.at[0] - 0.85, plans ? 0.1 + PLAN[1] / 2 : HIDDEN_Y, tile.at[1] + 0.85]}
          size={PLAN}
          color={palette.pink}
          highlighted={plans && highlight.has('plans')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
