import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './publish-subscribe-vs-queues.meta';

/**
 * Event-Driven Architecture · Publish/Subscribe vs Queues — on the left, the till's OrderPlaced event fans out
 * with a copy for every subscriber. On the right, drinks wait in a work queue and each is taken by exactly one
 * barista; adding baristas shortens the queue without changing the left-hand side.
 */

const TILL: Vec3 = [-5.5, 0.6, 0];
const EVENT: Vec3 = [-4, 0.3, 0];
const SUB_X = -1.5;
const SUBSCRIBERS = [
  { id: 'kitchen', color: palette.orange, z: -3 },
  { id: 'screen', color: palette.violet, z: -1 },
  { id: 'stock', color: palette.teal, z: 1 },
  { id: 'loyalty', color: palette.pink, z: 3 },
] as const;
const QUEUE_Z = 0;
const BARISTA_X = 5.5;
const BARISTA_Z = [0, -2, 2] as const;

const COPY_STEPS = new Set(['publish-subscribe', 'both-together']);

interface LinkProps {
  from: Vec3;
  to: Vec3;
  highlighted?: boolean;
  reducedMotion: boolean;
}

/** A thin bar along the floor joining two blocks. */
function Link({ from, to, highlighted = false, reducedMotion }: LinkProps) {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const mid: Vec3 = [(from[0] + to[0]) / 2, 0.1, (from[2] + to[2]) / 2];
  return (
    <group position={[...mid]} rotation={[0, -Math.atan2(dz, dx), 0]}>
      <Block
        position={[0, 0, 0]}
        size={[Math.hypot(dx, dz), 0.08, 0.08]}
        color={palette.slate}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const copies = stepId !== null && COPY_STEPS.has(stepId);
  const baristas = stepId === 'more-baristas' || stepId === 'both-together' ? 3 : 1;
  // Drinks being made, one in front of each barista; the rest wait in the queue.
  const working = stepId === 'the-morning-rush' || stepId === 'more-baristas' || stepId === 'both-together';
  const inHand = working ? baristas : 0;
  const waiting = 6 - inHand;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Publish/subscribe: the till, its event, and every subscriber */}
      <Block position={TILL} size={[1.2, 1.2, 1.2]} color={palette.violet} reducedMotion={reducedMotion} />
      <Block
        position={EVENT}
        size={[0.55, 0.55, 0.55]}
        color={palette.yellow}
        highlighted={highlight.has('event')}
        reducedMotion={reducedMotion}
      />
      {SUBSCRIBERS.map((sub) => (
        <group key={sub.id}>
          <Link from={EVENT} to={[SUB_X, 0, sub.z]} reducedMotion={reducedMotion} />
          <Block
            position={[SUB_X, 0.5, sub.z]}
            size={[1, 1, 1]}
            color={sub.color}
            highlighted={highlight.has(sub.id)}
            reducedMotion={reducedMotion}
          />
          {copies ? (
            <Block
              position={[SUB_X - 0.95, 0.2, sub.z]}
              size={[0.36, 0.36, 0.36]}
              color={palette.yellow}
              highlighted={highlight.has('copies')}
              reducedMotion={reducedMotion}
            />
          ) : null}
        </group>
      ))}

      {/* The kitchen hands its drinks to the work queue */}
      {stepId === 'both-together' ? (
        <Link
          from={[SUB_X, 0, -3]}
          to={[1, 0, QUEUE_Z]}
          highlighted={highlight.has('kitchen')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The work queue: drinks waiting in a line */}
      {Array.from({ length: waiting }, (_, i) => (
        <Block
          key={`job-${i}`}
          position={[4.2 - i * 0.65, 0.22, QUEUE_Z]}
          size={[0.44, 0.44, 0.44]}
          color={palette.pink}
          highlighted={highlight.has('jobs')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The baristas, each with the one drink they are making */}
      {BARISTA_Z.slice(0, baristas).map((z) => (
        <group key={`barista-${z}`}>
          <Block
            position={[BARISTA_X, 0.6, z]}
            size={[0.8, 1.2, 0.8]}
            color={palette.teal}
            highlighted={highlight.has('baristas')}
            reducedMotion={reducedMotion}
          />
          {working ? (
            <Block
              position={[BARISTA_X - 0.75, 0.22, z]}
              size={[0.44, 0.44, 0.44]}
              color={palette.pink}
              reducedMotion={reducedMotion}
            />
          ) : null}
        </group>
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
