import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './transactions-and-acid.meta';

/**
 * Databases & Data Modelling · Transactions & ACID — three tables in a row: orders (a violet slip), order lines (two
 * bars) and the stock shelves (a stack of Lattes and a stack of Brownies). A glass violet box is the transaction.
 * The order either lands whole (commit) or every piece goes back (rollback); a pink block marks the failed step.
 */

type StepId =
  | 'half-an-order'
  | 'all-or-nothing'
  | 'commit-and-roll-back'
  | 'errors-do-not-roll-back'
  | 'atomicity-and-consistency'
  | 'isolation-and-durability'
  | 'transactions-in-code'
  | 'keep-them-short';

interface Shot {
  /** The order slip and its two lines are in their tables. */
  order: boolean;
  /** The transaction box is closed around the tables. */
  box: boolean;
  /** The failed step's warning shows over the Brownies. */
  error: boolean;
  /** Lattes taken off the stack (0 or 1). */
  lattesTaken: number;
  /** Brownies taken off the stack (0 or 2). */
  browniesTaken: number;
}

const SHOTS: Record<StepId, Shot> = {
  'half-an-order': { order: true, box: false, error: true, lattesTaken: 1, browniesTaken: 0 },
  'all-or-nothing': { order: true, box: true, error: false, lattesTaken: 1, browniesTaken: 2 },
  'commit-and-roll-back': { order: false, box: true, error: true, lattesTaken: 0, browniesTaken: 0 },
  'errors-do-not-roll-back': { order: true, box: true, error: true, lattesTaken: 1, browniesTaken: 0 },
  'atomicity-and-consistency': { order: true, box: true, error: false, lattesTaken: 1, browniesTaken: 2 },
  'isolation-and-durability': { order: true, box: true, error: false, lattesTaken: 1, browniesTaken: 2 },
  'transactions-in-code': { order: false, box: true, error: true, lattesTaken: 0, browniesTaken: 0 },
  'keep-them-short': { order: true, box: true, error: false, lattesTaken: 1, browniesTaken: 2 },
};

const EMPTY: Shot = { order: false, box: false, error: false, lattesTaken: 0, browniesTaken: 0 };

const HIDDEN_Y = -3;
const ORDERS_X = -3.5;
const LINES_X = 0;
const LATTE_X = 2.8;
const BROWNIE_X = 4.2;
const LATTES = 4;
const BROWNIES = 5;
const STOCK_BLOCK: Vec3 = [0.8, 0.45, 0.8];

function stackY(index: number): number {
  return 0.25 + index * 0.5;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shot = stepId !== null && stepId in SHOTS ? SHOTS[stepId as StepId] : EMPTY;
  const durable = stepId === 'isolation-and-durability';
  const office = stepId === 'isolation-and-durability';
  const tested = stepId === 'transactions-in-code';
  const second = stepId === 'keep-them-short';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The three tables' bases */}
      <Block
        position={[ORDERS_X, 0.02, 0]}
        size={[2.4, 0.04, 2.4]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[LINES_X, 0.02, 0]}
        size={[2.4, 0.04, 2.4]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[(LATTE_X + BROWNIE_X) / 2, 0.02, 0]}
        size={[2.6, 0.04, 2.4]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* The order slip, in orders */}
      <Block
        position={shot.order ? [ORDERS_X, 0.35, 0] : [ORDERS_X, HIDDEN_Y, 0]}
        size={[1.4, 0.6, 1]}
        color={palette.violet}
        highlighted={highlight.has('slip')}
        reducedMotion={reducedMotion}
      />

      {/* Its two lines, in order_lines: the Latte (teal) and the Brownies (orange) */}
      <Block
        position={shot.order ? [LINES_X, 0.25, -0.5] : [LINES_X, HIDDEN_Y, -0.5]}
        size={[1.6, 0.4, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('lines')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={shot.order ? [LINES_X, 0.25, 0.4] : [LINES_X, HIDDEN_Y, 0.4]}
        size={[1.6, 0.4, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('lines')}
        reducedMotion={reducedMotion}
      />

      {/* The Latte stack: the top one leaves when a Latte is taken off */}
      {Array.from({ length: LATTES }, (_, index) => {
        const taken = index >= LATTES - shot.lattesTaken;
        return (
          <Block
            key={`latte-${index}`}
            position={taken ? [LATTE_X, HIDDEN_Y, 0] : [LATTE_X, stackY(index), 0]}
            size={STOCK_BLOCK}
            color={palette.teal}
            highlighted={highlight.has('stock')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The Brownie stack */}
      {Array.from({ length: BROWNIES }, (_, index) => {
        const taken = index >= BROWNIES - shot.browniesTaken;
        return (
          <Block
            key={`brownie-${index}`}
            position={taken ? [BROWNIE_X, HIDDEN_Y, 0] : [BROWNIE_X, stackY(index), 0]}
            size={STOCK_BLOCK}
            color={palette.orange}
            highlighted={highlight.has('stock')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The failed step: a pink warning over the Brownies */}
      <Block
        position={shot.error ? [BROWNIE_X, stackY(BROWNIES) + 0.4, 0] : [BROWNIE_X, HIDDEN_Y, 0]}
        size={[0.6, 0.6, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('error')}
        reducedMotion={reducedMotion}
      />

      {/* The transaction: a glass box around all three tables */}
      <Block
        position={shot.box ? [0.3, 1.5, 0] : [0.3, HIDDEN_Y - 2, 0]}
        size={[10.6, 3.1, 3]}
        color={palette.violet}
        opacity={0.15}
        highlighted={highlight.has('box')}
        reducedMotion={reducedMotion}
      />

      {/* Durability: the disk underneath lights up once committed */}
      <Block
        position={durable ? [0.3, 0.01, 0] : [0.3, HIDDEN_Y, 0]}
        size={[11, 0.02, 3.4]}
        color={palette.teal}
        highlighted={highlight.has('disk')}
        reducedMotion={reducedMotion}
      />

      {/* Isolation: the office, outside the box, looking in */}
      <Block
        position={office ? [0, 0.5, 3] : [0, HIDDEN_Y, 3]}
        size={[1.2, 1, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('office')}
        reducedMotion={reducedMotion}
      />

      {/* The test: every row as it was */}
      <Block
        position={tested ? [ORDERS_X, 0.3, 2.6] : [ORDERS_X, HIDDEN_Y, 2.6]}
        size={[1, 0.6, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('test')}
        reducedMotion={reducedMotion}
      />

      {/* Another customer's order, in its own small transaction */}
      <Block
        position={second ? [ORDERS_X, 0.35, 3] : [ORDERS_X, HIDDEN_Y, 3]}
        size={[1.4, 0.6, 1]}
        color={palette.yellow}
        highlighted={highlight.has('second-order')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={second ? [ORDERS_X, 0.7, 3] : [ORDERS_X, HIDDEN_Y - 2, 3]}
        size={[2, 1.4, 1.6]}
        color={palette.violet}
        opacity={0.15}
        highlighted={highlight.has('second-order')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
