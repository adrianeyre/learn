import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './adapter.meta';

/**
 * Design Patterns · Adapter — the café's till has a socket with two flat slots, and Acme's
 * card reader has three round pins that don't fit it. A teal travel plug (the adapter) slots
 * into the till on one side and takes Acme's pins on the other. In a test, Acme's reader turns
 * see-through: a mock. Beside it, a drink in a sleeve shows a decorator for comparison, and
 * finally the café's own house reader plugs straight in, with no adapter at all.
 */

type Lamp = 'off' | 'error' | 'approved';

interface Look {
  /** Where Acme's reader stands on the floor (its height is fixed). */
  acme: Vec3;
  /** Centre of the adapter, or null when it isn't there yet. */
  adapter: Vec3 | null;
  lamp: Lamp;
  mock: boolean;
  drink: boolean;
  house: boolean;
}

const ACME_PARKED: Vec3 = [3.2, 0, 0];
const ACME_TOO_CLOSE: Vec3 = [-1.2, 0, 0];
const ACME_PLUGGED: Vec3 = [-0.7, 0, 0];
const ACME_ASIDE: Vec3 = [2.9, 0, 2];
const ADAPTER_WAITING: Vec3 = [0.6, 0.9, 0];
const ADAPTER_PLUGGED: Vec3 = [-1.65, 0.9, 0];
const ADAPTER_ASIDE: Vec3 = [1.5, 0.9, 2];

const LOOKS: Readonly<Record<string, Look>> = {
  'a-terminal-that-does-not-fit': {
    acme: ACME_TOO_CLOSE,
    adapter: null,
    lamp: 'error',
    mock: false,
    drink: false,
    house: false,
  },
  'change-neither-side': { acme: ACME_PARKED, adapter: null, lamp: 'off', mock: false, drink: false, house: false },
  'the-adapter-pattern': {
    acme: ACME_PARKED,
    adapter: ADAPTER_WAITING,
    lamp: 'off',
    mock: false,
    drink: false,
    house: false,
  },
  'the-acme-card-reader': {
    acme: ACME_PLUGGED,
    adapter: ADAPTER_PLUGGED,
    lamp: 'approved',
    mock: false,
    drink: false,
    house: false,
  },
  'testing-the-adapter': {
    acme: ACME_PLUGGED,
    adapter: ADAPTER_PLUGGED,
    lamp: 'approved',
    mock: true,
    drink: false,
    house: false,
  },
  'adapter-or-decorator': {
    acme: ACME_PLUGGED,
    adapter: ADAPTER_PLUGGED,
    lamp: 'approved',
    mock: false,
    drink: true,
    house: false,
  },
  'when-and-where': {
    acme: ACME_ASIDE,
    adapter: ADAPTER_ASIDE,
    lamp: 'approved',
    mock: false,
    drink: false,
    house: true,
  },
};
const RESTING: Look = { acme: ACME_PARKED, adapter: null, lamp: 'off', mock: false, drink: false, house: false };

const TILL_X = -3;
const SOCKET_X = -2.15;
const LAMP_COLOURS: Readonly<Record<Lamp, string>> = {
  off: palette.floor,
  error: palette.pink,
  approved: palette.teal,
};

/** The house reader's body, standing just clear of the socket so its pins show. */
const HOUSE_X = -1.55;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const look = (stepId !== null ? LOOKS[stepId] : undefined) ?? RESTING;
  const [ax, , az] = look.acme;
  const acmeHighlighted = highlight.has('acme');
  const adapterHighlighted = highlight.has('adapter');
  const adapterAt = look.adapter;

  return (
    <>
      <Lights />
      <Floor />

      {/* The till: a body, a lamp on top and a socket with two flat slots on its right side */}
      <Block
        position={[TILL_X, 0.9, 0]}
        size={[1.6, 1.8, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[TILL_X, 1.9, 0]}
        size={[0.5, 0.2, 0.5]}
        color={LAMP_COLOURS[look.lamp]}
        highlighted={highlight.has('lamp')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SOCKET_X, 0.9, 0]}
        size={[0.1, 0.9, 0.9]}
        color={palette.slate}
        highlighted={highlight.has('socket')}
        reducedMotion={reducedMotion}
      />
      {[-0.18, 0.18].map((z) => (
        <Block
          key={`slot-${z}`}
          position={[SOCKET_X + 0.06, 0.9, z]}
          size={[0.04, 0.4, 0.08]}
          color={palette.floor}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Acme's card reader: an orange body with three round pins on its left side */}
      <Block
        position={[ax, 0.6, az]}
        size={[1, 1.2, 0.8]}
        color={palette.orange}
        highlighted={acmeHighlighted}
        reducedMotion={reducedMotion}
        opacity={look.mock ? 0.35 : 1}
      />
      {(
        [
          [0.9, 0],
          [0.6, -0.2],
          [0.6, 0.2],
        ] as const
      ).map(([y, z]) => (
        <Block
          key={`acme-pin-${y}-${z}`}
          position={[ax - 0.65, y, az + z]}
          size={[0.3, 0.12, 0.12]}
          color={palette.slate}
          highlighted={highlight.has('acme-pins') || acmeHighlighted}
          reducedMotion={reducedMotion}
          opacity={look.mock ? 0.35 : 1}
        />
      ))}

      {/* The adapter: a teal travel plug with two flat pins on its left side */}
      {adapterAt !== null ? (
        <>
          <Block
            position={adapterAt}
            size={[0.7, 0.7, 0.7]}
            color={palette.teal}
            highlighted={adapterHighlighted}
            reducedMotion={reducedMotion}
          />
          {[-0.18, 0.18].map((z) => (
            <Block
              key={`adapter-pin-${z}`}
              position={[adapterAt[0] - 0.5, adapterAt[1], adapterAt[2] + z]}
              size={[0.3, 0.35, 0.06]}
              color={palette.slate}
              highlighted={adapterHighlighted}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}

      {/* For comparison: a drink in a pink sleeve, a decorator that keeps the drink's shape */}
      {look.drink ? (
        <>
          <Block
            position={[2.8, 0.5, 0.4]}
            size={[0.6, 1, 0.6]}
            color={palette.violet}
            highlighted={highlight.has('drink')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[2.8, 0.5, 0.4]}
            size={[0.75, 0.45, 0.75]}
            color={palette.pink}
            highlighted={highlight.has('sleeve')}
            reducedMotion={reducedMotion}
            opacity={0.75}
          />
        </>
      ) : null}

      {/* The café's own house reader: yellow, with two flat pins that already match */}
      {look.house ? (
        <>
          <Block
            position={[HOUSE_X, 0.5, 0]}
            size={[0.9, 1, 0.8]}
            color={palette.yellow}
            highlighted={highlight.has('house-reader')}
            reducedMotion={reducedMotion}
          />
          {[-0.18, 0.18].map((z) => (
            <Block
              key={`house-pin-${z}`}
              position={[HOUSE_X - 0.55, 0.9, z]}
              size={[0.3, 0.35, 0.06]}
              color={palette.slate}
              highlighted={highlight.has('house-reader')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
