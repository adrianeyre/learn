import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './data-ownership-and-splitting-a-database.meta';

/**
 * Software Architecture Styles · Data Ownership & Splitting a Database — three services above one shared database
 * slab, with seven tables coloured by owner. A hidden read runs from Loyalty to Ordering's menu table. Then
 * Loyalty's tables slide onto a slab of their own, with a drinks copy beside them, an event carries a menu change
 * from Ordering to Loyalty, and last the event drops to the floor, lost.
 */

const GREY = '#8a8fa0';
const HIDDEN_Y = -1.5;
const SERVICE_Y = 3.2;
const TABLE_Y = 0.55;
const SERVICE: Vec3 = [1.4, 0.8, 0.8];
const TABLE: Vec3 = [0.8, 0.5, 0.8];
const MENU_X = -3.6;

interface Table {
  id: string;
  /** Where it sits on the shared slab, and where it moves to once Loyalty has its own store. */
  shared: number;
  split: number;
  color: string;
  owner: string;
}

const TABLES: Table[] = [
  { id: 'menu', shared: MENU_X, split: MENU_X, color: palette.orange, owner: 'ordering' },
  { id: 'orders', shared: -2.6, split: -2.6, color: palette.orange, owner: 'ordering' },
  { id: 'pending-stamps', shared: -1.6, split: -1.6, color: palette.orange, owner: 'ordering' },
  { id: 'recipes', shared: -0.5, split: -0.5, color: palette.yellow, owner: 'supplies' },
  { id: 'stock', shared: 0.5, split: 0.5, color: palette.yellow, owner: 'supplies' },
  { id: 'loyalty-cards', shared: 1.6, split: 3.6, color: palette.teal, owner: 'loyalty' },
  { id: 'stamped-orders', shared: 2.6, split: 4.6, color: palette.teal, owner: 'loyalty' },
];

const LOYALTY_SHARED_X = 2.1;
const LOYALTY_SPLIT_X = 4.6;

// The hidden read: down from Loyalty, across the slab, and down into Ordering's menu table.
const HIDDEN_READ: { position: Vec3; size: Vec3 }[] = [
  { position: [LOYALTY_SHARED_X, 2.2, 0], size: [0.07, 1.2, 0.07] },
  { position: [(MENU_X + LOYALTY_SHARED_X) / 2, 1.6, 0], size: [LOYALTY_SHARED_X - MENU_X + 0.07, 0.07, 0.07] },
  { position: [MENU_X, 1.2, 0], size: [0.07, 0.8, 0.07] },
];

function below(position: Vec3): Vec3 {
  return [position[0], HIDDEN_Y, position[2]];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const split =
    stepId === 'give-loyalty-its-own-store' || stepId === 'keep-a-copy-in-step' || stepId === 'the-cost-of-splitting';
  const hiddenReadShown = stepId === 'a-shared-database';
  const eventSent = stepId === 'keep-a-copy-in-step';
  const eventLost = stepId === 'the-cost-of-splitting';
  const loyaltyX = split ? LOYALTY_SPLIT_X : LOYALTY_SHARED_X;
  const eventAt: Vec3 = eventLost ? [1.8, 0.2, 1.6] : [1.0, SERVICE_Y, 1];

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The services */}
      <Block
        position={[-2.6, SERVICE_Y, 0]}
        size={SERVICE}
        color={palette.orange}
        highlighted={highlight.has('ordering')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, SERVICE_Y, 0]}
        size={SERVICE}
        color={palette.yellow}
        highlighted={highlight.has('supplies')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[loyaltyX, SERVICE_Y, 0]}
        size={SERVICE}
        color={palette.teal}
        highlighted={highlight.has('loyalty')}
        reducedMotion={reducedMotion}
      />

      {/* The shared database, which shrinks once Loyalty's tables leave, and Loyalty's own */}
      <Block
        position={[split ? -1.55 : -0.5, 0.15, 0]}
        size={[split ? 5.3 : 7.4, 0.3, 1.6]}
        color={palette.slate}
        highlighted={highlight.has('shared-db')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={split ? [4.6, 0.15, 0] : [4.6, HIDDEN_Y, 0]}
        size={[3.4, 0.3, 1.6]}
        color={palette.slate}
        highlighted={highlight.has('loyalty-db')}
        reducedMotion={reducedMotion}
      />

      {/* The tables, coloured by owner */}
      {TABLES.map((table) => (
        <Block
          key={table.id}
          position={[split ? table.split : table.shared, TABLE_Y, 0]}
          size={TABLE}
          color={table.color}
          highlighted={highlight.has(table.owner) || highlight.has(table.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Loyalty's own copy of which items are drinks */}
      <Block
        position={split ? [5.6, TABLE_Y, 0] : [5.6, HIDDEN_Y, 0]}
        size={TABLE}
        color={palette.teal}
        opacity={0.75}
        highlighted={highlight.has('copy')}
        reducedMotion={reducedMotion}
      />

      {/* The hidden read from Loyalty into Ordering's menu table */}
      {HIDDEN_READ.map((rod) => (
        <Block
          key={`read-${rod.position.join(',')}`}
          position={hiddenReadShown ? rod.position : below(rod.position)}
          size={rod.size}
          color={palette.pink}
          highlighted={highlight.has('hidden-read')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A menu-item-changed event: on its way to Loyalty, or dropped and lost */}
      <Block
        position={eventSent || eventLost ? eventAt : below(eventAt)}
        size={[0.4, 0.4, 0.4]}
        color={eventLost ? GREY : palette.violet}
        highlighted={highlight.has('event') || highlight.has('lost-event')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
