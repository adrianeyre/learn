import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './what-ddd-is-for.meta';

/**
 * Domain-Driven Design · What DDD Is For — the café's counter, kitchen and stockroom stand in a row, with the
 * software's model floating above: one matching block over each. The tangled till swallows them into one grey
 * System wired to everything, which then drifts away from the café; DDD splits the model back over the parts it
 * describes. Last, a tea stall appears with no model above it at all.
 */

const AREAS = [
  { id: 'counter', x: -3, color: palette.orange },
  { id: 'kitchen', x: 0, color: palette.teal },
  { id: 'stockroom', x: 3, color: palette.yellow },
] as const;
const MODEL_Y = 3.2;
const SYSTEM_HOME: Vec3 = [0, MODEL_Y, 0];
const SYSTEM_DRIFTED: Vec3 = [3.4, 4.6, -2.4];
const SYSTEM_GONE: Vec3 = [0, 10, 0];

const SWALLOWED = new Set(['get-the-practice-repo', 'the-tangled-till', 'when-words-drift']);
const TEA_STALL_SHOWN: Vec3 = [5.8, 0.45, 2.4];
const TEA_STALL_HIDDEN: Vec3 = [5.8, -1, 2.4];

// Blocks can't be rotated, so the System's wires are drawn as a frame: a short drop from the System, one rod
// along the row, then a drop into each part of the café.
const WIRES: { position: Vec3; size: Vec3 }[] = [
  { position: [0, 2.48, 0.3], size: [0.07, 0.36, 0.07] },
  { position: [0, 2.3, 0.3], size: [6.07, 0.07, 0.07] },
  ...AREAS.map((area) => ({ position: [area.x, 1.75, 0.3] as Vec3, size: [0.07, 1.1, 0.07] as Vec3 })),
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const swallowed = stepId !== null && SWALLOWED.has(stepId);
  const drifted = stepId === 'when-words-drift';
  const wired = stepId === 'get-the-practice-repo' || stepId === 'the-tangled-till';
  const systemAt = drifted ? SYSTEM_DRIFTED : swallowed ? SYSTEM_HOME : SYSTEM_GONE;

  return (
    <>
      <Lights />
      <Floor />

      {/* The counter: a long orange block with a slate till and two cups on top */}
      <Block
        position={[-3, 0.5, 0]}
        size={[2.2, 1, 1.1]}
        color={palette.orange}
        highlighted={highlight.has('counter')}
        reducedMotion={reducedMotion}
      />
      <Block position={[-3.5, 1.17, 0]} size={[0.6, 0.34, 0.5]} color={palette.slate} reducedMotion={reducedMotion} />
      {[-2.7, -2.35].map((x) => (
        <Block
          key={`cup-${x}`}
          position={[x, 1.12, 0.1]}
          size={[0.22, 0.24, 0.22]}
          color="#ffffff"
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The kitchen: a teal worktop with an oven door and a hob */}
      <Block
        position={[0, 0.45, 0]}
        size={[2, 0.9, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('kitchen')}
        reducedMotion={reducedMotion}
      />
      <Block position={[0, 0.42, 0.62]} size={[1.1, 0.5, 0.04]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block position={[0.4, 0.93, 0]} size={[0.5, 0.06, 0.5]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The stockroom: yellow shelves with milk cartons and coffee bags */}
      <Block
        position={[3, 0.55, -0.1]}
        size={[2, 1.1, 0.8]}
        color={palette.yellow}
        highlighted={highlight.has('stockroom')}
        reducedMotion={reducedMotion}
      />
      {[2.4, 2.8, 3.2].map((x) => (
        <Block
          key={`milk-${x}`}
          position={[x, 1.3, -0.1]}
          size={[0.26, 0.4, 0.26]}
          color="#ffffff"
          reducedMotion={reducedMotion}
        />
      ))}
      <Block position={[3.65, 1.25, -0.1]} size={[0.4, 0.3, 0.3]} color="#7a4b2a" reducedMotion={reducedMotion} />

      {/* The model: one block above each part, in the same colour, or swallowed by the System */}
      {AREAS.map((area) => (
        <Block
          key={`model-${area.id}`}
          position={swallowed ? systemAt : [area.x, MODEL_Y, 0]}
          size={[1.6, 0.5, 0.9]}
          color={area.color}
          highlighted={highlight.has('model')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Faint threads joining each model block to the part of the café it describes */}
      {!swallowed &&
        AREAS.map((area) => (
          <Block
            key={`thread-${area.id}`}
            position={[area.x, 2.05, 0]}
            size={[0.05, 1.7, 0.05]}
            color={area.color}
            opacity={0.45}
            reducedMotion={reducedMotion}
          />
        ))}

      {/* The tangled System: one big grey block that holds everything */}
      <Block
        position={systemAt}
        size={[2.6, 1, 1.3]}
        color="#8a8fa0"
        highlighted={highlight.has('system')}
        reducedMotion={reducedMotion}
      />

      {/* Its wires, reaching into every part of the café at once */}
      {wired &&
        WIRES.map((wire) => (
          <Block
            key={`wire-${wire.position.join(',')}`}
            position={wire.position}
            size={wire.size}
            color={palette.pink}
            highlighted={highlight.has('wires')}
            reducedMotion={reducedMotion}
          />
        ))}

      {/* The tea stall: one drink, one price, and no model at all */}
      <Block
        position={stepId === 'is-it-worth-it' ? TEA_STALL_SHOWN : TEA_STALL_HIDDEN}
        size={[1.1, 0.9, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('tea-stall')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
