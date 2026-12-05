import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './traces-and-spans.meta';

/**
 * Observability · Traces & Spans — one oat-milk order as a waterfall of spans on a timeline. First only the whole
 * request shows; then its two child spans appear under it, joined to their parent; attributes hang from the request
 * span; and the long call kitchen bar stands out as the slow step.
 */

const HIDDEN_Y = -2;
const LEFT = -4;
const WIDTH = 8; // the whole trace, 423 ms
const TOTAL_MS = 423;
const BAR_DEPTH = 0.5;
const BAR_HEIGHT = 0.5;

/** A bar from `startMs` lasting `ms`, on row `y`, as a Block's centre and size. */
function bar(startMs: number, ms: number, y: number): { position: Vec3; size: Vec3 } {
  const length = Math.max(0.3, (ms / TOTAL_MS) * WIDTH);
  const start = LEFT + (startMs / TOTAL_MS) * WIDTH;
  return { position: [start + length / 2, y, 0], size: [length, BAR_HEIGHT, BAR_DEPTH] };
}

const ROOT = bar(0, 423, 3);
const PAYMENT = bar(0, 11, 2.1);
const KITCHEN = bar(11, 411, 1.2);

const hide = ({ position, size }: { position: Vec3; size: Vec3 }) => ({
  position: [position[0], HIDDEN_Y, position[2]] as Vec3,
  size,
});

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const showRoot = stepId !== null;
  const showChildren = showRoot && stepId !== 'where-does-the-time-go';
  const showLinks = stepId === 'parents-children-and-kinds' || stepId === 'add-the-spans';
  const showTags =
    stepId === 'attributes-and-status' || stepId === 'read-the-waterfall' || stepId === 'traces-metrics-and-logs';

  const root = showRoot ? ROOT : hide(ROOT);
  const payment = showChildren ? PAYMENT : hide(PAYMENT);
  const kitchen = showChildren ? KITCHEN : hide(KITCHEN);

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The timeline: a rail from 0 ms to the end of the trace, with a tick at each end */}
      <Block
        position={[LEFT + WIDTH / 2, 0.45, 0]}
        size={[WIDTH + 0.2, 0.1, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block position={[LEFT, 0.6, 0]} size={[0.1, 0.4, 0.3]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[LEFT + WIDTH, 0.6, 0]}
        size={[0.1, 0.4, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* POST /orders: the root span, a SERVER span */}
      <Block {...root} color={palette.teal} highlighted={highlight.has('root')} reducedMotion={reducedMotion} />
      {/* take payment: an INTERNAL child span */}
      <Block {...payment} color={palette.violet} highlighted={highlight.has('payment')} reducedMotion={reducedMotion} />
      {/* call kitchen: a CLIENT child span, the slow step */}
      <Block {...kitchen} color={palette.orange} highlighted={highlight.has('kitchen')} reducedMotion={reducedMotion} />

      {/* Links from each child back to its parent, down the left-hand side */}
      <Block
        position={showLinks ? [LEFT - 0.4, 2.1, 0] : [LEFT - 0.4, HIDDEN_Y, 0]}
        size={[0.12, 1.9, 0.12]}
        color={palette.slate}
        highlighted={highlight.has('links')}
        reducedMotion={reducedMotion}
      />
      {[PAYMENT, KITCHEN].map((child, i) => (
        <Block
          key={`link-${i}`}
          position={showLinks ? [LEFT - 0.2, child.position[1], 0] : [LEFT - 0.2, HIDDEN_Y, 0]}
          size={[0.4, 0.12, 0.12]}
          color={palette.slate}
          highlighted={highlight.has('links')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Attributes: small tags hanging in front of the request span */}
      {[-1, 0.4, 1.8, 3.2].map((x, i) => (
        <Block
          key={`tag-${i}`}
          position={showTags ? [x, ROOT.position[1] + 0.55, 0.15] : [x, HIDDEN_Y, 0.15]}
          size={[0.9, 0.3, 0.12]}
          color={palette.yellow}
          highlighted={highlight.has('attributes')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
