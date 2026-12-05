import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './tcp-udp-ports.meta';

/**
 * Networking for Developers · TCP, UDP & Ports — the toolbox (client) on the left and the orders service on the
 * right, with a row of port doors. A tube is the TCP connection, three packets are the handshake, loose postcards
 * fly to the DNS server as UDP datagrams, and probe packets show nc's "succeeded" and "refused".
 */

const TUBE_BLUE = '#3d8bff';

/** The orders service's doors along its front face (x), at these heights (z offsets). The third is 8002. */
const DOORS: readonly number[] = [-1.1, -0.55, 0, 0.55, 1.1];
const LISTENING_DOOR = 2;
/** Where nc's probes knock: the listening door (8002) and a closed one at the end of the row. */
const LISTENING_Z = 0;
const CLOSED_Z = 1.1;

type Vec3 = [number, number, number];

const HIDDEN: Vec3 = [0, -1, 0];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const doorsLit = stepId !== null && stepId !== 'tcp-connections' && stepId !== 'udp-datagrams';
  const tube = stepId === 'tcp-connections' || stepId === 'three-way-handshake';
  const handshake = stepId === 'three-way-handshake';
  const udp = stepId === 'udp-datagrams';
  const probe = stepId === 'testing-with-nc';
  const listeningOnly = stepId === 'listening-sockets';

  return (
    <>
      <Lights />
      <Floor />
      {/* The toolbox, the client */}
      <Block position={[-3, 0.6, 0]} size={[1.2, 1.2, 1.2]} color={palette.slate} reducedMotion={reducedMotion} />
      {/* The orders service, the server */}
      <Block position={[3, 0.9, 0]} size={[1.2, 1.8, 3]} color={palette.teal} reducedMotion={reducedMotion} />
      {/* Its doors (ports) on the front face */}
      {DOORS.map((z, i) => (
        <Block
          key={`door-${z}`}
          position={[2.37, 0.45, z]}
          size={[0.06, 0.6, 0.36]}
          color={listeningOnly && i !== LISTENING_DOOR ? palette.slate : palette.yellow}
          highlighted={(doorsLit && highlight.has('doors')) || (i === LISTENING_DOOR && highlight.has('listening'))}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The DNS server, behind, with its door 53 */}
      <Block
        position={[1.6, 0.5, -3]}
        size={[1, 1, 1]}
        color={palette.pink}
        highlighted={highlight.has('dns')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.6, 0.4, -2.47]}
        size={[0.36, 0.5, 0.06]}
        color={palette.yellow}
        highlighted={highlight.has('dns-door')}
        reducedMotion={reducedMotion}
      />
      {/* The TCP connection: a see-through tube from the toolbox to door 8002 */}
      <Block
        position={tube ? [-0.2, 0.45, 0] : [-0.2, -1, 0]}
        size={[4.6, 0.5, 0.5]}
        color={TUBE_BLUE}
        opacity={0.3}
        highlighted={highlight.has('tube')}
        reducedMotion={reducedMotion}
      />
      {/* The handshake: SYN over, SYN-ACK back, ACK over */}
      <Block
        position={handshake ? [1.4, 0.45, 0.35] : HIDDEN}
        size={[0.4, 0.26, 0.26]}
        color={palette.violet}
        highlighted={highlight.has('syn')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={handshake ? [0, 0.45, -0.35] : HIDDEN}
        size={[0.4, 0.26, 0.26]}
        color={palette.orange}
        highlighted={highlight.has('syn-ack')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={handshake ? [-1.4, 0.45, 0.35] : HIDDEN}
        size={[0.4, 0.26, 0.26]}
        color={palette.teal}
        highlighted={highlight.has('ack')}
        reducedMotion={reducedMotion}
      />
      {/* UDP datagrams: loose postcards on the way to the DNS server */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`datagram-${i}`}
          position={udp ? [-2 + i * 1.1, 0.7 + (i % 2) * 0.25, -0.9 - i * 0.6] : HIDDEN}
          size={[0.4, 0.06, 0.28]}
          color={palette.yellow}
          highlighted={highlight.has('datagrams')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* nc's probes: one gets in at the listening door, one bounces off a closed door */}
      <Block
        position={probe ? [2.1, 0.45, LISTENING_Z] : HIDDEN}
        size={[0.34, 0.26, 0.26]}
        color={palette.teal}
        highlighted={highlight.has('probe')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={probe ? [1.2, 0.45, CLOSED_Z] : HIDDEN}
        size={[0.34, 0.26, 0.26]}
        color={palette.pink}
        highlighted={highlight.has('rst')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
