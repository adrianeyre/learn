import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './debugging-connections.meta';

/**
 * Networking for Developers · Debugging Connections — a laptop, the proxy and
 * the orders service in a row. The first hop is teal; the second is broken.
 * Five gates (DNS, route, port, TLS, app) appear on the broken hop and turn
 * teal one by one, except the port gate, which is pink until the fix. At the
 * end an order travels on to the stock room on the kitchen network.
 */

const LAPTOP: Vec3 = [-4.5, 0.3, 0];
const PROXY: Vec3 = [-1.2, 0.45, 0];
const ORDERS: Vec3 = [4, 0.4, 0];
const STOCK: Vec3 = [4, 0.4, -2.2];
const GATE_XS = [0.2, 0.9, 1.6, 2.3, 3.0];

const ORDER = [
  'the-symptom',
  'a-repeatable-order',
  'check-dns',
  'check-route',
  'check-port',
  'check-tls',
  'check-the-application',
  'the-whole-journey',
];
const GATE_IDS = ['gate-dns', 'gate-route', 'gate-port', 'gate-tls', 'gate-app'];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : ORDER.indexOf(stepId);
  const fixed = at >= 6;
  const gatesShown = at >= 1;
  /** Gate i has been checked once the Step for it (index i + 2) is reached. */
  const gateColor = (i: number) => {
    if (fixed) return palette.teal;
    if (at < i + 2) return palette.slate;
    return i === 2 ? palette.pink : palette.teal;
  };

  return (
    <>
      <Lights />
      <Floor />

      {/* The kitchen network, behind orders */}
      <Block
        position={[4, 0.04, -2.2]}
        size={[2, 0.08, 1.6]}
        color={palette.slate}
        opacity={0.35}
        reducedMotion={reducedMotion}
      />

      <Block position={LAPTOP} size={[1, 0.5, 0.8]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={PROXY}
        size={[0.9, 0.9, 0.9]}
        color={palette.orange}
        highlighted={highlight.has('proxy')}
        reducedMotion={reducedMotion}
      />
      <Block position={ORDERS} size={[0.8, 0.8, 0.8]} color={palette.teal} reducedMotion={reducedMotion} />
      <Block
        position={STOCK}
        size={[0.7, 0.7, 0.7]}
        color={palette.violet}
        highlighted={highlight.has('stock')}
        reducedMotion={reducedMotion}
      />

      {/* The first hop: laptop → proxy, always working */}
      <Block
        position={[(LAPTOP[0] + PROXY[0]) / 2, 0.12, 0]}
        size={[PROXY[0] - LAPTOP[0] - 1.2, 0.08, 0.2]}
        color={palette.teal}
        highlighted={highlight.has('first-hop')}
        reducedMotion={reducedMotion}
      />

      {/* The second hop: proxy → orders, broken until the fix */}
      <Block
        position={[(PROXY[0] + ORDERS[0]) / 2, 0.12, 0]}
        size={[ORDERS[0] - PROXY[0] - 1.1, 0.08, 0.2]}
        color={fixed ? palette.teal : palette.pink}
        opacity={fixed ? 1 : 0.6}
        highlighted={highlight.has('broken-hop')}
        reducedMotion={reducedMotion}
      />

      {/* The five gates */}
      {gatesShown
        ? GATE_XS.map((x, i) => (
            <Block
              key={GATE_IDS[i]}
              position={[x, 0.55, 0]}
              size={[0.18, 0.9, 0.9]}
              color={gateColor(i)}
              highlighted={highlight.has('gates') || highlight.has(GATE_IDS[i] ?? '')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* Port 8002 is open, beside the refused 8001 */}
      {stepId === 'check-port' || stepId === 'check-tls' ? (
        <Block
          position={[GATE_XS[2] ?? 1.6, 0.25, 0.8]}
          size={[0.3, 0.3, 0.3]}
          color={palette.teal}
          highlighted={highlight.has('right-port')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The whole journey: an order on its way to the stock room */}
      {stepId === 'the-whole-journey' ? (
        <>
          <Block
            position={[ORDERS[0], 0.12, -1.1]}
            size={[0.2, 0.08, 1.4]}
            color={palette.teal}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[ORDERS[0], 0.45, -1.1]}
            size={[0.3, 0.3, 0.3]}
            color={palette.orange}
            highlighted={highlight.has('order')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
