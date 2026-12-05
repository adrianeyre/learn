import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { MeshStandardMaterial } from 'three';
import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './hexagonal-architecture-ports-and-adapters.meta';

/**
 * Domain-Driven Design · Hexagonal Architecture (Ports & Adapters) — the café's domain as a purple hexagon.
 * A terminal and an in-memory store start mixed in on top of it, then move outside. Sockets (ports) in its
 * sides light up; the command line and a test plug into the driving ports on the left, and a JSON file into
 * the Order store port on the right, with the in-memory store beside it. Finally a receipt file sneaks inside
 * and the test light turns red.
 */

const HIGHLIGHT_EMISSIVE = '#ffd34d';
const RADIUS = 2.2;
const HEIGHT = 0.8;
const APOTHEM = RADIUS * Math.cos(Math.PI / 6);

/** A point out from the centre, square to one of the hexagon's sides (three.js puts 0° on +z). */
function out(degrees: number, distance: number, y: number): Vec3 {
  const a = (degrees * Math.PI) / 180;
  return [Math.sin(a) * distance, y, Math.cos(a) * distance];
}

const LEFT = 270;
const FRONT_LEFT = 330;
const RIGHT = 90;
const SOCKETS = [LEFT, FRONT_LEFT, RIGHT];

const PLUGGED = new Set(['adapters', 'keep-the-outside-out']);

/** The hexagon: a six-sided prism, glowing gently while highlighted. */
function Hexagon({ highlighted, reducedMotion }: { highlighted: boolean; reducedMotion: boolean }) {
  const material = useRef<MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    const m = material.current;
    if (!m) return;
    m.emissiveIntensity = highlighted ? (reducedMotion ? 0.35 : 0.28 + 0.1 * Math.sin(clock.elapsedTime * 3)) : 0;
  });
  return (
    <mesh position={[0, HEIGHT / 2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[RADIUS, RADIUS, HEIGHT, 6]} />
      <meshStandardMaterial ref={material} color={palette.violet} emissive={HIGHLIGHT_EMISSIVE} roughness={0.6} />
    </mesh>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const mixed = stepId === 'inside-and-outside';
  const plugged = stepId !== null && PLUGGED.has(stepId);
  const leaked = stepId === 'keep-the-outside-out';
  const top = HEIGHT + 0.3;

  // Where each adapter is: on top of the hexagon (mixed in), plugged into a socket, or parked outside.
  const cli: Vec3 = mixed ? [-0.9, top + 0.05, 0.9] : out(LEFT, plugged ? APOTHEM + 0.65 : 4.6, 0.4);
  const memory: Vec3 = mixed ? [0.9, top, 0.9] : plugged ? [3.4, 0.35, 1.5] : out(RIGHT + 30, 4.6, 0.35);
  const test: Vec3 = plugged ? out(FRONT_LEFT, APOTHEM + 0.55, 0.35) : out(FRONT_LEFT, 4.8, -1);
  const json: Vec3 = plugged ? out(RIGHT, APOTHEM + 0.55, 0.5) : out(RIGHT, 4.8, -1);
  const receipt: Vec3 = leaked ? [0.9, top, 0.9] : [0.9, -1, 0.9];

  return (
    <>
      <Lights />
      <Floor size={16} />

      <Hexagon highlighted={highlight.has('hexagon')} reducedMotion={reducedMotion} />

      {/* The domain, on top of the hexagon: Ordering, Loyalty and Supplies */}
      {[
        { x: -1, color: '#fff7ea' },
        { x: 0, color: palette.pink },
        { x: 1, color: palette.orange },
      ].map(({ x, color }) => (
        <Block
          key={`domain-${x}`}
          position={[x, top, -0.6]}
          size={[0.8, 0.6, 0.8]}
          color={color}
          highlighted={highlight.has('domain')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The ports: dark sockets in the hexagon's sides */}
      {SOCKETS.map((degrees) => (
        <Block
          key={`socket-${degrees}`}
          position={out(degrees, APOTHEM + 0.08, 0.4)}
          size={[0.42, 0.42, 0.42]}
          color="#2a2140"
          highlighted={highlight.has('sockets')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Driving adapter: the command line, a dark terminal with a teal screen */}
      <Block
        position={cli}
        size={[0.9, 0.7, 0.7]}
        color={palette.slate}
        highlighted={highlight.has('cli')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[cli[0], cli[1] + 0.05, cli[2] + 0.36]}
        size={[0.7, 0.45, 0.04]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />

      {/* Driving adapter: a test */}
      <Block
        position={test}
        size={[0.6, 0.7, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('test')}
        reducedMotion={reducedMotion}
      />

      {/* Driven adapters: the JSON file, and the in-memory store that could swap in for it */}
      <Block
        position={json}
        size={[0.5, 1, 0.75]}
        color={palette.yellow}
        highlighted={highlight.has('json')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={memory}
        size={[0.8, 0.7, 0.8]}
        color="#a8b0c0"
        highlighted={highlight.has('memory')}
        reducedMotion={reducedMotion}
      />

      {/* The receipt file that sneaks inside on the json-in-the-domain branch */}
      <Block
        position={receipt}
        size={[0.45, 0.6, 0.12]}
        color={palette.yellow}
        highlighted={highlight.has('receipt')}
        reducedMotion={reducedMotion}
      />

      {/* The hexagon test's light on a post */}
      <Block
        position={[-3.4, 0.6, -2.2]}
        size={[0.14, 1.2, 0.14]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.4, 1.4, -2.2]}
        size={[0.5, 0.5, 0.5]}
        color={leaked ? palette.pink : palette.teal}
        highlighted={highlight.has('light')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
