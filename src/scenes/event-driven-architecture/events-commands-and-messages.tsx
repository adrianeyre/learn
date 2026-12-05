import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './events-commands-and-messages.meta';

/**
 * Event-Driven Architecture · Events, Commands & Messages — a sender on the left and a column of parts on the
 * right. An orange command travels along one line to its one handler, the till; a yellow event sits on a bus and
 * copies go to every subscriber; and a command with no handler stops at an empty spot.
 */

const SENDER: Vec3 = [-3.5, 0.5, 0];
const PART_X = 3;
const BUS_X = 0.5;
const PARTS = [
  { id: 'till', color: palette.violet, z: -3 },
  { id: 'kitchen', color: palette.pink, z: -1 },
  { id: 'stock', color: palette.teal, z: 1 },
  { id: 'loyalty', color: palette.slate, z: 3 },
] as const;
const SUBSCRIBERS = PARTS.filter((p) => p.id !== 'till');
const EMPTY_Z = 5;

const COMMAND_STEPS = new Set(['commands-ask', 'commands-can-fail', 'naming-and-choosing']);
const EVENT_STEPS = new Set(['events-tell', 'commands-can-fail', 'naming-and-choosing']);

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
  const command = stepId !== null && COMMAND_STEPS.has(stepId);
  const event = stepId !== null && EVENT_STEPS.has(stepId);
  const intro = stepId === 'messages-in-the-cafe';
  const refused = stepId === 'commands-can-fail';

  return (
    <>
      <Lights />
      <Floor />

      {/* The sender: the command line, or a customer */}
      <Block position={SENDER} size={[1.2, 1, 1.2]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The parts of the café */}
      {PARTS.map((part) => (
        <Block
          key={part.id}
          position={[PART_X, 0.5, part.z]}
          size={[1, 1, 1]}
          color={part.color}
          highlighted={highlight.has(part.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Three kinds of message, waiting beside the sender */}
      {intro
        ? [palette.orange, palette.yellow, palette.teal].map((color, i) => (
            <Block
              key={color}
              position={[-2.2, 0.25, -1 + i]}
              size={[0.45, 0.45, 0.45]}
              color={color}
              highlighted={highlight.has('messages')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* A command: one line to its one handler, the till */}
      {command ? (
        <>
          <Link
            from={SENDER}
            to={[PART_X, 0, -3]}
            highlighted={highlight.has('command')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[PART_X - 1, 0.3, -2.6]}
            size={[0.45, 0.45, 0.45]}
            color={palette.orange}
            highlighted={highlight.has('command')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* A command nobody handles stops at an empty spot */}
      {refused ? (
        <>
          <Block
            position={[PART_X, 0.03, EMPTY_Z]}
            size={[1, 0.06, 1]}
            color={palette.slate}
            opacity={0.4}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[PART_X - 1.2, 0.3, EMPTY_Z]}
            size={[0.45, 0.45, 0.45]}
            color={palette.orange}
            highlighted={highlight.has('refused')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* An event: on the bus, with a copy at every subscriber */}
      {event ? (
        <>
          <Block
            position={[BUS_X, 0.15, 1]}
            size={[0.5, 0.3, 5]}
            color={palette.yellow}
            highlighted={highlight.has('bus')}
            reducedMotion={reducedMotion}
          />
          <Link from={[PART_X, 0, -3]} to={[BUS_X, 0, -1.5]} reducedMotion={reducedMotion} />
          <Block
            position={[BUS_X, 0.55, 1]}
            size={[0.5, 0.5, 0.5]}
            color={palette.yellow}
            highlighted={highlight.has('event')}
            reducedMotion={reducedMotion}
          />
          {SUBSCRIBERS.map((part) => (
            <group key={`copy-${part.id}`}>
              <Link from={[BUS_X, 0, part.z]} to={[PART_X, 0, part.z]} reducedMotion={reducedMotion} />
              <Block
                position={[PART_X - 1.1, 0.25, part.z]}
                size={[0.36, 0.36, 0.36]}
                color={palette.yellow}
                highlighted={highlight.has('copies')}
                reducedMotion={reducedMotion}
              />
            </group>
          ))}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
