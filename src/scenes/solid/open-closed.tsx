import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './open-closed.meta';

/**
 * SOLID Principles · Open/Closed — a price calculator box. First its lid comes
 * off so a new discount rule can be stuffed into the if/elif stack inside. Then
 * the lid stays shut and discounts plug into sockets on its front instead,
 * with a small list beside it naming the discounts in use.
 */

const BODY: Vec3 = [0, 0.8, 0];
const LID_SHUT: Vec3 = [0, 1.7, 0];
const LID_OPEN: Vec3 = [0, 3.4, -1.4];
const SOCKET_X = [-1, 0, 1] as const;
const SOCKET_Y = 0.8;
const PLUGGED_Z = 1.35;
const WAITING_Z = 3;

const SOCKET_STEPS = new Set(['open-and-closed', 'the-discount-slot', 'plug-in-a-new-discount', 'where-it-stops']);
const STAFF_PLUGGED = new Set(['the-discount-slot', 'plug-in-a-new-discount', 'where-it-stops']);
const STUDENT_PLUGGED = new Set(['plug-in-a-new-discount', 'where-it-stops']);

function waiting(x: number): Vec3 {
  return [x * 1.4, 0.3, WAITING_Z];
}

function plugged(i: number): Vec3 {
  return [SOCKET_X[i]!, SOCKET_Y, PLUGGED_Z];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const opened = stepId === 'a-new-discount';
  const sockets = stepId !== null && SOCKET_STEPS.has(stepId);
  const staffIn = stepId !== null && STAFF_PLUGGED.has(stepId);
  const studentIn = stepId !== null && STUDENT_PLUGGED.has(stepId);
  const listed = stepId === 'where-it-stops' ? 3 : 2;

  // The STUDENT block: waiting on the floor, pushed into the open box, or plugged into the third socket.
  const studentAt: Vec3 = opened ? [0, 2.75, 0] : studentIn ? plugged(2) : waiting(1);

  return (
    <>
      <Lights />
      <Floor />

      {/* The price calculator and its lid */}
      <Block
        position={BODY}
        size={[3, 1.6, 2]}
        color={palette.violet}
        highlighted={highlight.has('calculator')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={opened ? LID_OPEN : LID_SHUT}
        size={[3.1, 0.2, 2.1]}
        color={palette.slate}
        highlighted={highlight.has('lid')}
        reducedMotion={reducedMotion}
      />

      {/* The if/elif rules inside, seen only while the lid is off */}
      {opened
        ? [0, 1, 2].map((i) => (
            <Block
              key={`rule-${i}`}
              position={[0, 1.75 + i * 0.25, 0]}
              size={[2.4, 0.16, 1.4]}
              color={palette.yellow}
              highlighted={highlight.has('chain')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* The sockets on the front: the Discount slot */}
      {sockets
        ? SOCKET_X.map((x) => (
            <Block
              key={`socket-${x}`}
              position={[x, SOCKET_Y, 1.02]}
              size={[0.66, 0.66, 0.08]}
              color={palette.slate}
              highlighted={highlight.has('sockets')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* The discounts: STAFF, HAPPYHOUR and the new STUDENT */}
      <Block
        position={staffIn ? plugged(0) : waiting(-1)}
        size={[0.5, 0.5, 0.6]}
        color={palette.orange}
        highlighted={highlight.has('staff')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={staffIn ? plugged(1) : waiting(0)}
        size={[0.5, 0.5, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('happy-hour')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={studentAt}
        size={[0.5, 0.5, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('student')}
        reducedMotion={reducedMotion}
      />

      {/* ALL_DISCOUNTS: a small board beside the calculator, one line per discount in use */}
      {sockets ? (
        <>
          <Block
            position={[2.6, 0.9, 0]}
            size={[0.9, 1.8, 0.12]}
            color={palette.yellow}
            highlighted={highlight.has('list')}
            reducedMotion={reducedMotion}
          />
          {Array.from({ length: listed }, (_, i) => (
            <Block
              key={`line-${i}`}
              position={[2.6, 1.5 - i * 0.35, 0.09]}
              size={[0.6, 0.14, 0.05]}
              color={[palette.orange, palette.teal, palette.pink][i]!}
              highlighted={highlight.has('list') && i === 2}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
