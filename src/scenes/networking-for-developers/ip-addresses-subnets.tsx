import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './ip-addresses-subnets.meta';

/**
 * Networking for Developers · IP Addresses & Subnets — the café subnet and the kitchen subnet side by side, with
 * the toolbox standing on both. An address floats above as four blocks (then eight for IPv6), the internet rises
 * as a cloud for public addresses, and the toolbox's loopback and doors light up for localhost and 0.0.0.0.
 */

const CAFE_FLOOR = '#cfc4f2';
const KITCHEN_FLOOR = '#bfe8d8';
const INTERNET_BLUE = '#3d8bff';

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const addressShown = stepId === 'what-an-ip-address-is' || stepId === 'cidr-notation';
  const ipv6 = stepId === 'ipv6';
  const cidr = stepId === 'cidr-notation';
  const internet = stepId === 'private-and-public';
  const loopback = stepId === 'localhost-and-loopback' || stepId === 'zero-zero-zero-zero';
  const doors = stepId === 'zero-zero-zero-zero';

  return (
    <>
      <Lights />
      <Floor />
      {/* The café subnet and the kitchen subnet */}
      <Block
        position={[-1.6, 0.03, 0]}
        size={[3.6, 0.06, 4]}
        color={CAFE_FLOOR}
        highlighted={highlight.has('cafe-subnet')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[2.2, 0.03, 0]}
        size={[3.6, 0.06, 4]}
        color={KITCHEN_FLOOR}
        highlighted={highlight.has('kitchen-subnet')}
        reducedMotion={reducedMotion}
      />
      {/* Café hosts: the proxy and two menu services */}
      <Block position={[-2.6, 0.55, -0.8]} size={[0.8, 1, 1]} color={palette.orange} reducedMotion={reducedMotion} />
      {[-0.4, 0.9].map((z) => (
        <Block
          key={`menu-${z}`}
          position={[-1.6, 0.4, z]}
          size={[0.7, 0.7, 0.7]}
          color={palette.teal}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* Kitchen host: the stock room */}
      <Block position={[2.8, 0.45, -0.6]} size={[0.8, 0.8, 0.8]} color={palette.pink} reducedMotion={reducedMotion} />
      {/* The toolbox, standing across both subnets */}
      <Block
        position={[0.3, 0.45, 0.8]}
        size={[1.2, 0.8, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('toolbox')}
        reducedMotion={reducedMotion}
      />
      {/* Its loopback: a small loop on top */}
      <Block
        position={[0.3, loopback ? 1.05 : 0.6, 0.8]}
        size={[0.5, 0.18, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('loopback')}
        reducedMotion={reducedMotion}
      />
      {/* Its doors: one on each subnet's side */}
      {[-0.32, 0.92].map((x) => (
        <Block
          key={`door-${x}`}
          position={[x, doors ? 0.4 : -0.6, 0.8]}
          size={[0.06, 0.5, 0.36]}
          color={palette.yellow}
          highlighted={highlight.has('doors')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* An IPv4 address: four blocks (the first three are the network part) */}
      {[0, 1, 2, 3].map((i) => (
        <Block
          key={`v4-${i}`}
          position={[-1.65 + i * 1.1 + (cidr && i === 3 ? 0.5 : 0), addressShown ? 2 : -1, 0]}
          size={[0.9, 0.5, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('address') || (highlight.has('network-part') && i < 3)}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* An IPv6 address: eight smaller groups */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <Block
          key={`v6-${i}`}
          position={[-3.15 + i * 0.9, ipv6 ? 2 : -1, 0]}
          size={[0.75, 0.4, 0.35]}
          color={palette.violet}
          highlighted={highlight.has('ipv6')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The public internet: a cloud far to the right */}
      <Block
        position={[5.6, internet ? 1.2 : -1.5, -0.4]}
        size={[1.6, 1, 1.4]}
        color={INTERNET_BLUE}
        opacity={0.55}
        highlighted={highlight.has('internet')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
