import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './proxies-reverse-proxies.meta';

/**
 * Networking for Developers · Proxies & Reverse Proxies — a laptop, the café's
 * nginx reverse proxy and three services. Two separate connections light up; a
 * forward proxy appears beside the laptop for comparison; the published door
 * glows; the orders route joins; Host and X-Forwarded-For tokens ride the
 * proxy-to-service lines; and a lock shows the proxy doing the HTTPS.
 */

const ORDER = [
  'the-middle-of-the-conversation',
  'forward-and-reverse',
  'the-cafes-front-door',
  'route-by-path',
  'the-host-header',
  'x-forwarded-for',
  'what-else-it-does',
];

const LAPTOP_X = -4.5;
const PROXY_X = 0;
const SERVICE_X = 4;
const LINE_Y = 0.5;
/** z of menu-1, menu-2 and orders. */
const MENU_1 = -1.4;
const MENU_2 = 0;
const ORDERS = 1.4;
const BACK_LINE_X = (PROXY_X + 0.6 + SERVICE_X - 0.5) / 2;
const BACK_LINE_LENGTH = SERVICE_X - 0.5 - (PROXY_X + 0.6);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : ORDER.indexOf(stepId);
  const ordersRouted = at >= 3;
  const lines = highlight.has('connections');

  return (
    <>
      <Lights />
      <Floor />

      {/* Your laptop */}
      <Block
        position={[LAPTOP_X, 0.35, 0]}
        size={[1.2, 0.7, 0.9]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* Connection 1: laptop to proxy */}
      <Block
        position={[(LAPTOP_X + 0.6 + PROXY_X - 0.6) / 2, LINE_Y, 0]}
        size={[PROXY_X - 0.6 - (LAPTOP_X + 0.6), 0.08, 0.08]}
        color={palette.teal}
        highlighted={lines}
        reducedMotion={reducedMotion}
      />

      {/* A forward proxy, only to compare: on the client's side */}
      {stepId === 'forward-and-reverse' ? (
        <Block
          position={[LAPTOP_X + 1.5, 0.6, 0]}
          size={[0.7, 1.2, 0.9]}
          color={palette.orange}
          highlighted={highlight.has('forward')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* HTTPS ends at the proxy */}
      {stepId === 'what-else-it-does' ? (
        <Block
          position={[-1.8, LINE_Y + 0.25, 0]}
          size={[0.4, 0.45, 0.3]}
          color={palette.pink}
          highlighted={highlight.has('tls')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The reverse proxy, and its published door (port 8080) */}
      <Block
        position={[PROXY_X, 0.75, 0]}
        size={[1.2, 1.5, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('proxy')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PROXY_X - 0.65, 0.45, 0]}
        size={[0.1, 0.7, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('door')}
        reducedMotion={reducedMotion}
      />

      {/* Connection 2: proxy to the services */}
      {[MENU_1, MENU_2].map((z) => (
        <Block
          key={`line-${z}`}
          position={[BACK_LINE_X, LINE_Y, z]}
          size={[BACK_LINE_LENGTH, 0.08, 0.08]}
          color={palette.teal}
          highlighted={lines && z === MENU_2}
          reducedMotion={reducedMotion}
        />
      ))}
      {ordersRouted ? (
        <Block
          position={[BACK_LINE_X, LINE_Y, ORDERS]}
          size={[BACK_LINE_LENGTH, 0.08, 0.08]}
          color={palette.teal}
          highlighted={highlight.has('orders')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* menu-1, menu-2 and orders */}
      {[MENU_1, MENU_2].map((z) => (
        <Block
          key={`menu-${z}`}
          position={[SERVICE_X, 0.5, z]}
          size={[1, 1, 1]}
          color={palette.teal}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[SERVICE_X, 0.5, ORDERS]}
        size={[1, 1, 1]}
        color={ordersRouted ? palette.teal : palette.slate}
        opacity={ordersRouted ? 1 : 0.3}
        highlighted={highlight.has('orders')}
        reducedMotion={reducedMotion}
      />

      {/* Host rides to menu-2 */}
      {stepId === 'the-host-header' ? (
        <Block
          position={[BACK_LINE_X, LINE_Y + 0.25, MENU_2]}
          size={[0.4, 0.4, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('host')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* X-Forwarded-For: a list that grows, one address per proxy */}
      {stepId === 'x-forwarded-for'
        ? [0, 1].map((i) => (
            <Block
              key={`xff-${i}`}
              position={[BACK_LINE_X, LINE_Y + 0.25 + i * 0.4, MENU_1]}
              size={[0.4, 0.35, 0.4]}
              color={palette.orange}
              highlighted={highlight.has('xff')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
