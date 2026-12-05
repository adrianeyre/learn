import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './stacks-and-queues.meta';

/**
 * Data Structures & Algorithms · Stacks & Queues — a pile of cups (a stack) beside the line of orders at the counter
 * (a queue). A fourth cup is pushed on top; the front order is served and a new one joins the back; with a list,
 * every order shuffles forward; a rush order jumps to the front (a priority queue).
 */

const HIDDEN_Y = -2;
const CUP_X = -4;
const CUP: Vec3 = [0.9, 0.35, 0.9];
const ORDER: Vec3 = [0.6, 0.6, 0.6];
const COUNTER_TOP: Vec3 = [4.5, 1.45, 0];

/** Where an order stands in the line: slot 0 is the front, next to the counter. */
function slot(n: number): Vec3 {
  return [3 - n * 1.1, ORDER[1] / 2, 0];
}

const hidden = (x: number): Vec3 => [x, HIDDEN_Y, 0];

interface QueueState {
  o1: Vec3;
  o2: Vec3;
  o3: Vec3;
  o4: Vec3;
  o5: Vec3;
  rush: Vec3;
}

function queueFor(stepId: string | null): QueueState {
  switch (stepId) {
    case 'build-a-queue':
      return { o1: COUNTER_TOP, o2: slot(0), o3: slot(1), o4: slot(2), o5: slot(3), rush: hidden(-2) };
    case 'why-pop-0-is-slow':
      return { o1: hidden(4.5), o2: COUNTER_TOP, o3: slot(0.5), o4: slot(1.5), o5: slot(2.5), rush: hidden(-2) };
    case 'rush-orders-with-heapq':
    case 'choosing-between-them':
      return { o1: hidden(4.5), o2: hidden(4.5), o3: slot(1), o4: slot(2), o5: slot(3), rush: slot(0) };
    default:
      return { o1: slot(0), o2: slot(1), o3: slot(2), o4: slot(3), o5: hidden(-1.5), rush: hidden(-2) };
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const pushed = stepId === 'build-a-stack';
  const shuffling = stepId === 'why-pop-0-is-slow';
  const queue = queueFor(stepId);
  const cupsLit = highlight.has('cups');
  const ordersLit = highlight.has('orders');

  const orderColour = (id: 'o1' | 'o2' | 'o3' | 'o4' | 'o5'): string => {
    if (id === 'o5' && stepId === 'build-a-queue') return palette.yellow;
    if (shuffling && (id === 'o3' || id === 'o4' || id === 'o5')) return palette.pink;
    return palette.teal;
  };
  const orderLit = (id: 'o1' | 'o2' | 'o3' | 'o4' | 'o5'): boolean =>
    (ordersLit && !(shuffling && (id === 'o1' || id === 'o2'))) ||
    (highlight.has('front-order') && id === 'o1') ||
    (highlight.has('new-order') && id === 'o5');

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The coffee machine, behind the pile of cups */}
      <Block position={[CUP_X, 0.9, -1.4]} size={[1.4, 1.8, 0.9]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The pile of cups: a stack. Three to start; a fourth is pushed on top. */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`cup-${i}`}
          position={[CUP_X, CUP[1] / 2 + i * 0.4, 0]}
          size={CUP}
          color={palette.violet}
          highlighted={cupsLit}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={pushed ? [CUP_X, CUP[1] / 2 + 3 * 0.4, 0] : [CUP_X + 1.6, HIDDEN_Y, 0]}
        size={CUP}
        color={palette.yellow}
        highlighted={highlight.has('top-cup')}
        reducedMotion={reducedMotion}
      />

      {/* The counter */}
      <Block position={[4.5, 0.55, 0]} size={[1.3, 1.1, 3]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The line of orders: a queue, front nearest the counter */}
      {(['o1', 'o2', 'o3', 'o4', 'o5'] as const).map((id) => (
        <Block
          key={id}
          position={queue[id]}
          size={ORDER}
          color={orderColour(id)}
          highlighted={orderLit(id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The rush order, which jumps to the front */}
      <Block
        position={queue.rush}
        size={ORDER}
        color={palette.orange}
        highlighted={highlight.has('rush-order')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
