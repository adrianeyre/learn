import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './event-notification-vs-event-carried-state-transfer.meta';

/**
 * Event-Driven Architecture · Event Notification vs Event-Carried State Transfer — the till on the left and three
 * subscribers on the right. First a tiny event goes out and rods reach back to the till for details; then the till
 * goes offline and everyone fails; then a full event goes out and they carry on alone.
 */

const TILL: Vec3 = [-3.2, 0.8, 0];
const SUBSCRIBERS = [
  { id: 'kitchen', x: 1, color: palette.orange },
  { id: 'stock', x: 2.4, color: palette.teal },
  { id: 'loyalty', x: 3.8, color: palette.pink },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const tillDown = stepId === 'asking-back' || stepId === 'carry-the-state';
  const askBack = stepId === 'a-thin-event' || stepId === 'asking-back';
  const failing = stepId === 'asking-back';
  const fullEvent = stepId === 'carry-the-state';
  const compare = stepId === 'choosing';

  // Where each event sits: on its way to the subscribers, side by side in front of the till, or hidden.
  const thinAt: Vec3 = compare ? [-1.5, 0.3, 1.6] : askBack ? [-0.6, 0.3, 1.4] : [-3.2, -1, 0];
  const fullAt: Vec3 = compare ? [1.2, 0.5, 1.6] : fullEvent ? [-0.6, 0.5, 1.4] : [-3.2, -1, 0];

  return (
    <>
      <Lights />
      <Floor />

      {/* The till: purple, or grey and sunk while offline */}
      <Block
        position={tillDown ? [TILL[0], 0.5, TILL[2]] : TILL}
        size={[1.4, 1.6, 1.4]}
        color={tillDown ? palette.slate : palette.violet}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />

      {/* The subscribers: they sink when they can't do their job */}
      {SUBSCRIBERS.map((s) => (
        <Block
          key={s.id}
          position={[s.x, failing ? 0.3 : 0.6, 0]}
          size={[1, 1.2, 1]}
          color={s.color}
          highlighted={highlight.has(s.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The rods each subscriber uses to ask the till for the order's details */}
      {askBack
        ? SUBSCRIBERS.map((s, i) => {
            const length = s.x - TILL[0];
            return (
              <Block
                key={`ask-${s.id}`}
                position={[TILL[0] + length / 2, 1.5 + i * 0.25, -0.2 - i * 0.2]}
                size={[length, 0.06, 0.06]}
                color={palette.slate}
                highlighted={highlight.has('ask-back')}
                reducedMotion={reducedMotion}
              />
            );
          })
        : null}

      {/* The thin event: just an id */}
      <Block
        position={thinAt}
        size={[0.35, 0.35, 0.35]}
        color={palette.slate}
        highlighted={highlight.has('thin-event')}
        reducedMotion={reducedMotion}
      />

      {/* The full event: striped with the items, customer and total */}
      <Block
        position={fullAt}
        size={[1.1, 0.8, 0.6]}
        color={palette.yellow}
        highlighted={highlight.has('full-event')}
        reducedMotion={reducedMotion}
      />
      {[palette.orange, palette.teal, palette.pink].map((color, i) => (
        <Block
          key={`stripe-${i}`}
          position={[fullAt[0], fullAt[1] + 0.25 - i * 0.25, fullAt[2] + 0.32]}
          size={[0.8, 0.12, 0.04]}
          color={color}
          highlighted={highlight.has('full-event')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A copy of the full event in front of each subscriber */}
      {fullEvent
        ? SUBSCRIBERS.map((s) => (
            <Block
              key={`copy-${s.id}`}
              position={[s.x, 0.25, 1]}
              size={[0.6, 0.4, 0.4]}
              color={palette.yellow}
              highlighted={highlight.has('full-event')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
