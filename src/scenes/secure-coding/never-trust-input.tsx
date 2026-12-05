import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './never-trust-input.meta';

/**
 * Secure Coding · Never Trust Input — a validation gate. Four lanes of requests (body, query, headers, file) run in
 * from the left to the café's API. The minus-ten order slides in and the till goes negative. A gate rises with one
 * slot the shape of a good order; the bad order is stopped, a test robot checks the gate, a good order passes and
 * the bad ones bounce back with a 422 tag. Finally the gate stretches across every lane.
 */

const ORDER = [
  'all-input-is-untrusted',
  'exploit-the-quantity',
  'allow-lists-and-deny-lists',
  'validation-and-sanitisation',
  'test-then-fix',
  'replay-the-attack',
  'check-every-door',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const LANES: readonly { id: string; z: number; size: Vec3; color: string }[] = [
  { id: 'body', z: -1.8, size: [0.5, 0.5, 0.5], color: palette.teal },
  { id: 'query', z: -0.6, size: [0.7, 0.25, 0.35], color: palette.teal },
  { id: 'headers', z: 0.6, size: [0.4, 0.6, 0.3], color: palette.teal },
  { id: 'file', z: 1.8, size: [0.55, 0.12, 0.45], color: palette.yellow },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const arriving = stepId === 'all-input-is-untrusted';
  const exploited = reached(stepId, 'exploit-the-quantity');
  const gated = reached(stepId, 'allow-lists-and-deny-lists');
  const stopped = reached(stepId, 'validation-and-sanitisation');
  const tested = reached(stepId, 'test-then-fix');
  const replayed = reached(stepId, 'replay-the-attack');
  const wide = stepId === 'check-every-door';
  const negative = exploited && !tested;

  const badOrder: Vec3 = !exploited
    ? [-6, HIDDEN_Y, -0.6]
    : replayed
      ? [-3.6, 0.1, -0.6]
      : stopped
        ? [-0.5, 0.1, -0.6]
        : [2.3, 0.1, -0.6];
  const gateY = (y: number) => (gated ? y : y - 2.5);

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The lanes requests arrive along, from the left */}
      {LANES.map((lane) => (
        <Block
          key={`lane-${lane.id}`}
          position={[-3, 0.02, lane.z]}
          size={[6, 0.04, 0.6]}
          color={palette.floor}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A request on each lane: the body, the query string, the headers and a file */}
      {LANES.map((lane) => (
        <Block
          key={lane.id}
          position={[arriving ? -2.2 : -6, arriving ? lane.size[1] / 2 + 0.04 : HIDDEN_Y, lane.z]}
          size={lane.size}
          color={lane.color}
          highlighted={highlight.has(lane.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The café's API */}
      <Block
        position={[3.6, 0.7, 0]}
        size={[1.8, 1.4, 4.6]}
        color={palette.violet}
        highlighted={highlight.has('api')}
        reducedMotion={reducedMotion}
      />

      {/* The till sign: green and high when the totals are right, pink and low when one goes negative */}
      <Block position={[5.2, 0.7, -2.8]} size={[0.14, 1.4, 0.14]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[5.2, negative ? 0.35 : 1.6, -2.75]}
        size={[0.9, 0.6, 0.12]}
        color={negative ? palette.pink : palette.teal}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />

      {/* The minus-ten order: a flat, odd-shaped parcel */}
      <Block
        position={badOrder}
        size={[0.8, 0.16, 0.3]}
        color={palette.pink}
        highlighted={highlight.has('bad-order')}
        reducedMotion={reducedMotion}
      />

      {/* The gate, with one slot (on the headers lane) the shape of a good order */}
      <Block
        position={[0, gateY(0.5), -0.925]}
        size={[0.2, 1, 2.55]}
        color={palette.orange}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, gateY(0.5), 1.525]}
        size={[0.2, 1, 1.35]}
        color={palette.orange}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, gateY(0.8), 0.6]}
        size={[0.2, 0.4, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />

      {/* Every other door: the gate stretches across two more lanes */}
      {[-3, 3].map((z) => (
        <Block
          key={`wide-${z}`}
          position={[0, wide ? 0.5 : -2, z]}
          size={[0.2, 1, 1.3]}
          color={palette.orange}
          highlighted={highlight.has('gate-wide')}
          reducedMotion={reducedMotion}
        />
      ))}
      {[-3, 3].map((z) => (
        <Block
          key={`wide-lane-${z}`}
          position={[-3, wide ? 0.02 : -2, z]}
          size={[6, 0.04, 0.6]}
          color={palette.floor}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The test robot beside the gate */}
      <Block
        position={tested ? [-0.7, 0.35, 2.9] : [-0.7, HIDDEN_Y, 2.9]}
        size={[0.45, 0.7, 0.35]}
        color={palette.yellow}
        highlighted={highlight.has('robot')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={tested ? [-0.7, 0.9, 2.9] : [-0.7, HIDDEN_Y, 2.9]}
        size={[0.32, 0.32, 0.32]}
        color={palette.yellow}
        highlighted={highlight.has('robot')}
        reducedMotion={reducedMotion}
      />

      {/* A good order, two lattes, through the slot */}
      <Block
        position={replayed ? [1.6, 0.25, 0.6] : [-6, HIDDEN_Y, 0.6]}
        size={[0.4, 0.4, 0.4]}
        color={palette.teal}
        highlighted={highlight.has('good-order')}
        reducedMotion={reducedMotion}
      />

      {/* An order with an extra price field: bounced back */}
      <Block
        position={replayed ? [-3.6, 0.25, 1.8] : [-6, HIDDEN_Y, 1.8]}
        size={[0.4, 0.4, 0.4]}
        color={palette.teal}
        highlighted={highlight.has('extra-field')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={replayed ? [-3.6, 0.5, 2.05] : [-6, HIDDEN_Y, 2.05]}
        size={[0.15, 0.15, 0.15]}
        color={palette.pink}
        reducedMotion={reducedMotion}
      />

      {/* 422 tags over the bounced parcels */}
      {[-0.6, 1.8].map((z) => (
        <Block
          key={`tag-${z}`}
          position={replayed ? [-3.6, 0.85, z] : [-6, HIDDEN_Y, z]}
          size={[0.4, 0.06, 0.3]}
          color={palette.orange}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
