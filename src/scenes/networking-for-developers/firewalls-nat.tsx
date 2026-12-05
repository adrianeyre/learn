import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './firewalls-nat.meta';

/**
 * Networking for Developers · Firewalls & NAT — your laptop outside a yellow
 * firewall wall with Docker's gateway in it; the café network (proxy, menus,
 * orders) inside; the internal kitchen network (stock) behind. Steps show the
 * wall, NAT going out, a port forward coming in, a refused unpublished port,
 * a second laptop and the loopback-only DNS port, the kitchen with no way out,
 * and finally the proxy's allow/deny rule for the stock room.
 */

const LAPTOP: Vec3 = [-5, 0.3, 0];
const OTHER_LAPTOP: Vec3 = [-5, 0.3, 1.8];
const WALL_X = -3;
const PROXY: Vec3 = [-1.6, 0.45, 0.8];
const MENU_1: Vec3 = [0.2, 0.35, 1.4];
const MENU_2: Vec3 = [0.2, 0.35, 0.4];
const ORDERS: Vec3 = [1.8, 0.35, -0.3];
const TOOLBOX: Vec3 = [3, 0.35, -0.3];
const STOCK: Vec3 = [1.2, 0.35, -1.9];
const DNS: Vec3 = [-1.6, 0.3, 2];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const proxyInKitchen = stepId === 'allow-and-deny';

  return (
    <>
      <Lights />
      <Floor />

      {/* The networks: the café (violet) and the internal kitchen (grey) */}
      <Block
        position={[0.6, 0.04, 0.9]}
        size={[5.4, 0.08, 2.6]}
        color={palette.violet}
        opacity={0.3}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.4, 0.04, -1.6]}
        size={[3.8, 0.08, 1.8]}
        color={palette.slate}
        opacity={0.35}
        highlighted={highlight.has('kitchen')}
        reducedMotion={reducedMotion}
      />

      {/* The firewall wall, with Docker's gateway in it */}
      <Block
        position={[WALL_X, 0.7, 0.3]}
        size={[0.2, 1.4, 4.6]}
        color={palette.yellow}
        opacity={0.55}
        highlighted={highlight.has('wall')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[WALL_X, 0.45, 0.8]}
        size={[0.4, 0.5, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('gateway')}
        reducedMotion={reducedMotion}
      />

      {/* Laptops */}
      <Block position={LAPTOP} size={[1, 0.5, 0.8]} color={palette.slate} reducedMotion={reducedMotion} />
      {stepId === 'who-can-reach-it' ? (
        <Block
          position={OTHER_LAPTOP}
          size={[1, 0.5, 0.8]}
          color={palette.slate}
          highlighted={highlight.has('other-laptop')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The café's containers */}
      <Block
        position={PROXY}
        size={[0.9, 0.9, 0.9]}
        color={palette.orange}
        highlighted={highlight.has('proxy')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={DNS}
        size={[0.6, 0.6, 0.6]}
        color={palette.yellow}
        highlighted={highlight.has('dns')}
        reducedMotion={reducedMotion}
      />
      {[MENU_1, MENU_2].map((position, i) => (
        <Block
          key={`menu-${i}`}
          position={position}
          size={[0.7, 0.7, 0.7]}
          color={palette.teal}
          opacity={stepId === 'published-ports' ? 0.5 : 1}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block position={ORDERS} size={[0.7, 0.7, 0.7]} color={palette.teal} reducedMotion={reducedMotion} />
      <Block position={TOOLBOX} size={[0.7, 0.7, 0.7]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={STOCK}
        size={[0.7, 0.7, 0.7]}
        color={palette.violet}
        highlighted={highlight.has('stock')}
        reducedMotion={reducedMotion}
      />

      {/* NAT: a packet from the toolbox heads out through the gateway */}
      {stepId === 'nat' ? (
        <Block
          position={[WALL_X - 0.6, 0.45, 0.8]}
          size={[0.3, 0.3, 0.3]}
          color={palette.orange}
          highlighted={highlight.has('outgoing')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Port forwarding: laptop → wall → proxy */}
      {stepId === 'port-forwarding' || stepId === 'who-can-reach-it' ? (
        <Block
          position={[(LAPTOP[0] + PROXY[0]) / 2, 0.45, 0.8]}
          size={[PROXY[0] - LAPTOP[0] - 1.2, 0.08, 0.08]}
          color={palette.teal}
          highlighted={highlight.has('forward')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* An unpublished port: refused at the wall */}
      {stepId === 'published-ports' ? (
        <Block
          position={[WALL_X - 0.35, 0.45, 1.6]}
          size={[0.35, 0.35, 0.35]}
          color={palette.pink}
          highlighted={highlight.has('refused')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* allow / deny: the proxy joins the kitchen; the toolbox is allowed, the laptop is denied */}
      {proxyInKitchen ? (
        <>
          <Block
            position={[PROXY[0], 0.12, -0.6]}
            size={[0.2, 0.08, 2.4]}
            color={palette.orange}
            highlighted={highlight.has('proxy-kitchen')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0.7, 0.9, -0.3]}
            size={[4.2, 0.08, 0.08]}
            color={palette.teal}
            highlighted={highlight.has('allowed')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[PROXY[0] - 0.75, 0.45, 0.8]}
            size={[0.35, 0.35, 0.35]}
            color={palette.pink}
            highlighted={highlight.has('denied')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
