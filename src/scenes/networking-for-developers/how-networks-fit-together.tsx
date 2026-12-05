import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './how-networks-fit-together.meta';

/**
 * Networking for Developers · How Networks Fit Together — a laptop on the left and the Learn Café's network on the
 * right (proxy, two menu services, toolbox and DNS). Four layer slabs stack beside the laptop, and a line of packets
 * travels from the laptop to the café: one hop for the link layer, a route for IP, a port for transport, and the
 * whole journey for opening a web page.
 */

const CAFE_FLOOR = '#cfc4f2';

/** The four layers, bottom to top: link, IP, transport, application. */
const LAYERS: readonly { id: string; color: string }[] = [
  { id: 'link', color: palette.violet },
  { id: 'ip', color: palette.orange },
  { id: 'transport', color: palette.teal },
  { id: 'application', color: palette.pink },
];

type Vec3 = [number, number, number];

/** Where the five packets sit in each shot. */
function packetPositions(stepId: string | null): Vec3[] {
  switch (stepId) {
    case 'hosts-and-packets':
      return [0, 1, 2, 3, 4].map((i): Vec3 => [-3.2 + i * 0.75, 0.45, 0.8]);
    case 'link-layer':
      // One hop inside the café: a single packet between the toolbox and the menu service beside it.
      return [0, 1, 2, 3, 4].map((i): Vec3 => (i === 0 ? [3.4, 0.45, 1.45] : [3.4, -0.6, 1.45]));
    case 'ip-layer':
      // A route: laptop → proxy → menu service.
      return [
        [-2.2, 0.45, 0.8],
        [-0.6, 0.45, 0.6],
        [1.2, 0.45, 0.3],
        [2.4, 0.45, -0.3],
        [3.2, 0.45, -0.8],
      ];
    case 'opening-a-web-page':
      // First to DNS for the address, then on to the proxy and a menu service.
      return [
        [-2.2, 0.45, 1.4],
        [-0.4, 0.45, 2.1],
        [0.8, 0.45, 1.2],
        [2.1, 0.45, 0.2],
        [3.2, 0.45, -0.8],
      ];
    default:
      return [0, 1, 2, 3, 4].map((i): Vec3 => [-4 + i * 0.1, -0.6, 0.8]);
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const layersShown = stepId !== null && stepId !== 'hosts-and-packets' && stepId !== 'start-the-cafe';
  const dnsShown = stepId === 'opening-a-web-page' || stepId === 'start-the-cafe';
  const port = stepId === 'transport-and-application';

  return (
    <>
      <Lights />
      <Floor />
      {/* The laptop: a base and a screen */}
      <Block
        position={[-4.2, 0.12, 0.8]}
        size={[1.6, 0.16, 1.1]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-4.2, 0.75, 0.3]}
        size={[1.6, 1.1, 0.1]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      {/* The four layers, stacked beside the laptop */}
      {LAYERS.map((layer, i) => (
        <Block
          key={layer.id}
          position={[-4.2, layersShown ? 1.8 + i * 0.42 : -1, -0.8]}
          size={[1.8, 0.34, 1]}
          color={layer.color}
          highlighted={highlight.has('layers') || highlight.has(layer.id)}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The café's network: a floor of its own */}
      <Block
        position={[2.4, 0.03, 0]}
        size={[4.6, 0.06, 4]}
        color={CAFE_FLOOR}
        highlighted={highlight.has('cafe-network')}
        reducedMotion={reducedMotion}
      />
      {/* The proxy at the front door */}
      <Block
        position={[0.9, 0.6, 0]}
        size={[0.8, 1.1, 1.4]}
        color={palette.orange}
        highlighted={highlight.has('proxy')}
        reducedMotion={reducedMotion}
      />
      {/* Two menu services behind it */}
      {[-0.8, 0.8].map((z) => (
        <Block
          key={`menu-${z}`}
          position={[3.4, 0.5, z]}
          size={[0.9, 0.9, 0.9]}
          color={palette.teal}
          highlighted={highlight.has('menu')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The port: a small door on the front menu service */}
      <Block
        position={[2.93, port ? 0.4 : -0.6, -0.8]}
        size={[0.06, 0.5, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('port')}
        reducedMotion={reducedMotion}
      />
      {/* The toolbox, a host inside the café */}
      <Block
        position={[3.4, 0.3, 2.1]}
        size={[0.6, 0.5, 0.6]}
        color={palette.slate}
        highlighted={highlight.has('toolbox') || highlight.has('hop')}
        reducedMotion={reducedMotion}
      />
      {/* The DNS server */}
      <Block
        position={[-0.4, dnsShown ? 0.4 : -0.8, 2.4]}
        size={[0.7, 0.7, 0.7]}
        color={palette.pink}
        highlighted={highlight.has('dns')}
        reducedMotion={reducedMotion}
      />
      {/* The packets */}
      {packetPositions(stepId).map((position, i) => (
        <Block
          key={`packet-${i}`}
          position={position}
          size={[0.32, 0.24, 0.24]}
          color={palette.yellow}
          highlighted={highlight.has('packets') || highlight.has('hop')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
