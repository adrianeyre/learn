import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './event-driven-architecture-explained.meta';

/**
 * Event-Driven Architecture · Event-Driven Architecture Explained — the till on the left and the kitchen, stock
 * room and loyalty scheme on the right. First grey lines join the till to each part, and a message waits at one
 * of them. Then the lines go, an event bus stands in the middle, and copies of one OrderPlaced event travel along
 * it to every part, even while loyalty is down.
 */

const TILL: Vec3 = [-3.5, 0.6, 0];
const PART_X = 3;
const PARTS = [
  { id: 'kitchen', color: palette.orange, z: -2 },
  { id: 'stock', color: palette.teal, z: 0 },
  { id: 'loyalty', color: palette.pink, z: 2 },
] as const;
const SCREEN_Z = 4;
const BUS_X = 0;

const EVENT_STEPS = new Set(['announce-what-happened', 'try-the-event-bus', 'the-trade-offs']);
const LOYALTY_DOWN = new Set(['one-part-down', 'try-the-event-bus']);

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
  const events = stepId !== null && EVENT_STEPS.has(stepId);
  const loyaltyDown = stepId !== null && LOYALTY_DOWN.has(stepId);
  const screen = stepId === 'the-trade-offs';
  const copies = stepId === 'try-the-event-bus' || stepId === 'the-trade-offs';
  // Where the one message is with direct calls: at the kitchen while waiting, stuck at loyalty when it's down.
  const callAt = stepId === 'one-part-down' ? 2 : 0;

  return (
    <>
      <Lights />
      <Floor />

      {/* The till */}
      <Block
        position={TILL}
        size={[1.6, 1.2, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />

      {/* The kitchen, stock room and loyalty scheme; loyalty sinks and turns grey when it's down */}
      {PARTS.map((part) => {
        const down = part.id === 'loyalty' && loyaltyDown;
        return (
          <Block
            key={part.id}
            position={[PART_X, down ? 0.25 : 0.5, part.z]}
            size={[1, down ? 0.5 : 1, 1]}
            color={down ? palette.slate : part.color}
            highlighted={highlight.has(part.id)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* A new subscriber: the screen over the counter */}
      {screen ? (
        <Block
          position={[PART_X, 0.5, SCREEN_Z]}
          size={[1, 1, 1]}
          color={palette.violet}
          highlighted={highlight.has('screen')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Direct calls: a line from the till to each part, and one message waiting at a part */}
      {!events
        ? PARTS.map((part) => (
            <Link
              key={`call-${part.id}`}
              from={TILL}
              to={[PART_X, 0, part.z]}
              highlighted={highlight.has('calls')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {!events && stepId !== null && stepId !== 'get-the-practice-repo' ? (
        <Block
          position={[PART_X - 1, 0.3, PARTS[callAt].z]}
          size={[0.4, 0.4, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('calls')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The event bus, with a short link from the till and from each subscriber */}
      {events ? (
        <>
          <Block
            position={[BUS_X, 0.15, screen ? 1 : 0]}
            size={[0.5, 0.3, screen ? 8 : 6]}
            color={palette.yellow}
            highlighted={highlight.has('bus')}
            reducedMotion={reducedMotion}
          />
          <Link from={TILL} to={[BUS_X, 0, 0]} reducedMotion={reducedMotion} />
          {[...PARTS.map((p) => p.z), ...(screen ? [SCREEN_Z] : [])].map((z) => (
            <Link key={`sub-${z}`} from={[BUS_X, 0, z]} to={[PART_X, 0, z]} reducedMotion={reducedMotion} />
          ))}
          {/* The OrderPlaced event on the bus */}
          <Block
            position={[BUS_X, 0.55, 0]}
            size={[0.5, 0.5, 0.5]}
            color={palette.yellow}
            highlighted={highlight.has('event')}
            reducedMotion={reducedMotion}
          />
          {/* Copies delivered to each subscriber */}
          {copies
            ? [...PARTS.map((p) => p.z), ...(screen ? [SCREEN_Z] : [])].map((z) => (
                <Block
                  key={`copy-${z}`}
                  position={[PART_X - 1.1, 0.25, z]}
                  size={[0.36, 0.36, 0.36]}
                  color={palette.yellow}
                  highlighted={highlight.has('copies')}
                  reducedMotion={reducedMotion}
                />
              ))
            : null}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
