import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './observer.meta';

/**
 * Design Patterns · Observer — the café kitchen and the things that hear when an order is
 * ready. First the kitchen is wired straight to two screens. Then the wires go, the kitchen
 * keeps a list of subscribers instead, and one "order ready" lights every listener at once:
 * two screens, then a text-alert phone, then a bell. Unsubscribing takes a tile off the list,
 * and a listener that raises an error stops the ones after it.
 */

type Glow = 'off' | 'on' | 'error';
type Listener = 'counter' | 'window' | 'phone' | 'bell';

interface Look {
  wires: boolean;
  tiles: number;
  phone: boolean;
  bell: boolean;
  glow: Readonly<Partial<Record<Listener, Glow>>>;
}

const LOOKS: Readonly<Record<string, Look>> = {
  'kitchen-knows-every-screen': {
    wires: true,
    tiles: 0,
    phone: false,
    bell: false,
    glow: { counter: 'on', window: 'on' },
  },
  'the-observer-pattern': { wires: false, tiles: 2, phone: false, bell: false, glow: {} },
  'the-subscribing-kitchen': {
    wires: false,
    tiles: 2,
    phone: false,
    bell: false,
    glow: { counter: 'on', window: 'on' },
  },
  'subscribe-and-unsubscribe': { wires: false, tiles: 1, phone: false, bell: false, glow: { window: 'on' } },
  'a-text-alert': {
    wires: false,
    tiles: 3,
    phone: true,
    bell: false,
    glow: { counter: 'on', window: 'on', phone: 'on' },
  },
  'publish-subscribe-everywhere': {
    wires: false,
    tiles: 4,
    phone: true,
    bell: true,
    glow: { counter: 'on', window: 'on', phone: 'on', bell: 'on' },
  },
  'observer-pitfalls': { wires: false, tiles: 4, phone: true, bell: true, glow: { counter: 'error' } },
};
const RESTING: Look = { wires: true, tiles: 0, phone: false, bell: false, glow: {} };

const KITCHEN_X = -3.5;
const KITCHEN_RIGHT = KITCHEN_X + 0.8;
const LIST_X = -1.8;
const SCREEN_Y = 1.35;

const SCREENS: readonly { id: 'counter' | 'window'; at: Vec3 }[] = [
  { id: 'counter', at: [1.2, 0, -1.2] },
  { id: 'window', at: [2.9, 0, 0] },
];
const PHONE_AT: Vec3 = [1.8, 0, 1.8];
const BELL_AT: Vec3 = [3.9, 0, 1.6];

function colourFor(glow: Glow | undefined): string {
  if (glow === 'on') return palette.teal;
  if (glow === 'error') return palette.pink;
  return palette.floor;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const look = (stepId !== null ? LOOKS[stepId] : undefined) ?? RESTING;
  const calling = Object.keys(look.glow).length > 0;
  const screensHighlighted = highlight.has('screens');

  return (
    <>
      <Lights />
      <Floor />

      {/* The kitchen (the subject), with a lamp on top that glows while it calls "order ready" */}
      <Block
        position={[KITCHEN_X, 0.8, 0]}
        size={[1.6, 1.6, 2.4]}
        color={palette.orange}
        highlighted={highlight.has('kitchen')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[KITCHEN_X, 1.75, 0]}
        size={[0.5, 0.3, 0.5]}
        color={calling ? palette.yellow : palette.slate}
        highlighted={highlight.has('kitchen') && calling}
        reducedMotion={reducedMotion}
      />

      {/* Before Observer: wires running straight from the kitchen to each screen */}
      {look.wires
        ? SCREENS.map(({ id, at }) => {
            const end = at[0] - 0.7;
            return (
              <Block
                key={`wire-${id}`}
                position={[(KITCHEN_RIGHT + end) / 2, SCREEN_Y, at[2]]}
                size={[end - KITCHEN_RIGHT, 0.08, 0.08]}
                color={palette.slate}
                highlighted={highlight.has('wires')}
                reducedMotion={reducedMotion}
              />
            );
          })
        : null}

      {/* After Observer: the list of subscribers, one yellow tile each */}
      {look.tiles > 0 ? (
        <Block
          position={[LIST_X, 0.05, 0]}
          size={[0.8, 0.1, 0.8]}
          color={palette.slate}
          highlighted={highlight.has('list')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {Array.from({ length: look.tiles }, (_, i) => (
        <Block
          key={`tile-${i}`}
          position={[LIST_X, 0.25 + i * 0.32, 0]}
          size={[0.6, 0.24, 0.6]}
          color={palette.yellow}
          highlighted={highlight.has('list')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The two screens: a stand, a frame and a face that lights up */}
      {SCREENS.map(({ id, at }) => {
        const lit = highlight.has(`${id}-screen`) || screensHighlighted;
        return [
          <Block
            key={`${id}-stand`}
            position={[at[0], 0.45, at[2]]}
            size={[0.12, 0.9, 0.12]}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />,
          <Block
            key={`${id}-frame`}
            position={[at[0], SCREEN_Y, at[2]]}
            size={[1.4, 0.9, 0.15]}
            color={palette.slate}
            highlighted={lit}
            reducedMotion={reducedMotion}
          />,
          <Block
            key={`${id}-face`}
            position={[at[0], SCREEN_Y, at[2] + 0.1]}
            size={[1.2, 0.7, 0.05]}
            color={colourFor(look.glow[id])}
            highlighted={lit}
            reducedMotion={reducedMotion}
          />,
        ];
      })}

      {/* The text alert: a phone that lights up when it gets the text */}
      {look.phone ? (
        <>
          <Block
            position={[PHONE_AT[0], 0.4, PHONE_AT[2]]}
            size={[0.45, 0.8, 0.12]}
            color={palette.pink}
            highlighted={highlight.has('phone')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[PHONE_AT[0], 0.45, PHONE_AT[2] + 0.07]}
            size={[0.35, 0.55, 0.03]}
            color={colourFor(look.glow.phone)}
            highlighted={highlight.has('phone')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* A kitchen bell: one more listener */}
      {look.bell ? (
        <>
          <Block
            position={[BELL_AT[0], 0.1, BELL_AT[2]]}
            size={[0.9, 0.2, 0.9]}
            color={palette.slate}
            highlighted={highlight.has('bell')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[BELL_AT[0], 0.5, BELL_AT[2]]}
            size={[0.7, 0.6, 0.7]}
            color={look.glow.bell === 'on' ? palette.teal : palette.yellow}
            highlighted={highlight.has('bell')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
