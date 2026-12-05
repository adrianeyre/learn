import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './load-balancing-health-checks.meta';

/**
 * Nginx & HTTPS · Load Balancing & Health Checks — clients (slate, left) send requests to Nginx (a teal platform,
 * centre) holding its upstream block (a violet slab). Two lanes run from Nginx to the café's copies, cafe-1 (pink, back)
 * and cafe-2 (pink, front). Requests are white boxes on the lanes. When cafe-2 stops, it sinks and a red block marks
 * it, an orange block at Nginx shows it's temporarily disabled, and every request runs to cafe-1. For sticky sessions,
 * each copy carries a small yellow stack of orders, and a shared database (white, back right) rises behind them.
 */

const HIDDEN = -1.5;
const NGINX_X = -0.5;
const COPY_X = 3.6;
const CAFE_1_Z = -1.2;
const CAFE_2_Z = 1.2;
const CLIENT_X = -5.5;
const CLIENT_ZS = [-1.2, 0, 1.2] as const;
const STOPPED_RED = '#e5484d';

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const stopped = step === 'passive-health-checks';
  const sticky = step === 'sticky-sessions';
  const manyClients = step === 'choose-a-method';

  // Requests on the lanes: alternating normally, all on cafe-1's lane when cafe-2 is stopped.
  const requests: [number, number][] = stopped
    ? [
        [1.2, CAFE_1_Z],
        [2.4, CAFE_1_Z],
      ]
    : step === 'an-upstream-block' || manyClients
      ? [
          [1.8, CAFE_1_Z],
          [1.2, CAFE_2_Z],
        ]
      : [];

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Clients: one, or three when choosing a method */}
      {CLIENT_ZS.map((z) => (
        <Block
          key={`client-${z}`}
          position={[CLIENT_X, z === 0 || manyClients ? 0.35 : HIDDEN, z]}
          size={[1, 0.7, 0.9]}
          color={palette.slate}
          highlighted={highlight.has('clients')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block position={[-3.3, 0.02, 0]} size={[3, 0.04, 0.4]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* Nginx and its upstream block */}
      <Block
        position={[NGINX_X, 0.1, 0]}
        size={[2.4, 0.2, 2.4]}
        color={palette.teal}
        highlighted={highlight.has('nginx')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[NGINX_X, 0.3, 0]}
        size={[1.4, 0.2, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('upstream')}
        reducedMotion={reducedMotion}
      />
      {/* Temporarily disabled: an orange mark on cafe-2's side of Nginx */}
      <Block
        position={[NGINX_X + 1, stopped ? 0.45 : HIDDEN, CAFE_2_Z * 0.6]}
        size={[0.35, 0.5, 0.35]}
        color={palette.orange}
        highlighted={highlight.has('disabled')}
        reducedMotion={reducedMotion}
      />

      {/* Lanes to the two copies */}
      <Block position={[1.8, 0.02, CAFE_1_Z]} size={[2.6, 0.04, 0.4]} color="#ffffff" reducedMotion={reducedMotion} />
      <Block position={[1.8, 0.02, CAFE_2_Z]} size={[2.6, 0.04, 0.4]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* cafe-1 and cafe-2; cafe-2 sinks when it's stopped */}
      <Block
        position={[COPY_X, 0.7, CAFE_1_Z]}
        size={[0.9, 1.4, 0.9]}
        color={palette.pink}
        highlighted={highlight.has('copies')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[COPY_X, stopped ? 0.15 : 0.7, CAFE_2_Z]}
        size={[0.9, stopped ? 0.3 : 1.4, 0.9]}
        color={palette.pink}
        highlighted={highlight.has('copies')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[COPY_X, stopped ? 0.55 : HIDDEN, CAFE_2_Z]}
        size={[0.5, 0.5, 0.5]}
        color={STOPPED_RED}
        highlighted={highlight.has('stopped')}
        reducedMotion={reducedMotion}
      />

      {/* Requests on the lanes */}
      {[0, 1].map((i) => (
        <Block
          key={`request-${i}`}
          position={[requests[i]?.[0] ?? 0, requests[i] ? 0.3 : HIDDEN, requests[i]?.[1] ?? 0]}
          size={[0.3, 0.3, 0.3]}
          color="#ffffff"
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Each copy's own orders, and the shared database that fixes it */}
      {[CAFE_1_Z, CAFE_2_Z].map((z) => (
        <Block
          key={`orders-${z}`}
          position={[COPY_X + 0.85, sticky ? 0.25 : HIDDEN, z]}
          size={[0.4, z === CAFE_1_Z ? 0.5 : 0.2, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('orders')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[COPY_X + 2.2, sticky ? 0.6 : HIDDEN, 0]}
        size={[1, 1.2, 1]}
        color="#ffffff"
        highlighted={highlight.has('database')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
