import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './layered-architecture.meta';

/**
 * Software Architecture Styles · Layered Architecture — the café's app as twelve blocks in four colours. First they
 * lie in one tangled heap; then they sort into four floors (presentation, application, domain, data) with arrows
 * pointing only downwards. Later the middle application block turns to glass with a rod straight through it (a
 * pass-through layer), and last a pink oat milk rod runs through every floor.
 */

const HIDDEN_Y = -3;
const COLUMNS = [-2.2, 0, 2.2];
const BLOCK: Vec3 = [2, 0.6, 1.6];
const HEAPED: Vec3 = [1, 0.6, 0.9];

interface Layer {
  id: string;
  y: number;
  color: string;
}

const LAYERS: Layer[] = [
  { id: 'presentation', y: 3.9, color: palette.violet },
  { id: 'application', y: 2.9, color: palette.orange },
  { id: 'domain', y: 1.9, color: palette.teal },
  { id: 'data', y: 0.9, color: palette.yellow },
];

// Where each block lies in the tangled heap, by layer then column: the colours are deliberately mixed up.
const HEAP: Vec3[][] = [
  [
    [-0.6, 0.3, 0.4],
    [0.7, 0.9, -0.3],
    [-0.2, 1.5, 0.1],
  ],
  [
    [0.5, 0.3, -0.5],
    [-0.9, 0.9, -0.2],
    [0.3, 1.5, 0.5],
  ],
  [
    [-0.3, 0.9, 0.6],
    [1.1, 0.3, 0.4],
    [-1.1, 1.5, -0.4],
  ],
  [
    [-1.3, 0.3, -0.3],
    [0.2, 0.9, -0.6],
    [0.8, 2.1, 0],
  ],
];

// The downward arrows on the left: a rod from each floor to the next, with a flat head just above the floor below.
const ARROW_X = -3.8;
const ARROWS = LAYERS.slice(0, -1).map((layer) => ({ y: layer.y - 0.5 }));

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const tangled = stepId === null || stepId === 'a-tangled-file';
  const passThrough = stepId === 'anaemic-layers';
  const oatMilk = stepId === 'changes-that-cut-across';

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The twelve blocks: in a heap, or sorted into four floors */}
      {LAYERS.map((layer, l) =>
        COLUMNS.map((x, c) => {
          const isPassThrough = passThrough && layer.id === 'application' && c === 1;
          const heaped = HEAP[l]?.[c] ?? [x, 0.3, 0];
          return (
            <Block
              key={`${layer.id}-${c}`}
              position={tangled ? heaped : [x, layer.y, 0]}
              size={tangled ? HEAPED : BLOCK}
              color={layer.color}
              opacity={isPassThrough ? 0.3 : 1}
              highlighted={
                highlight.has('tangle') ||
                highlight.has(layer.id) ||
                (isPassThrough && highlight.has('pass-through')) ||
                (c === 2 && highlight.has('oat-milk'))
              }
              reducedMotion={reducedMotion}
            />
          );
        }),
      )}

      {/* Calls go downwards: a rod and a flat arrowhead between each pair of floors */}
      {ARROWS.map((arrow) => (
        <Block
          key={`arrow-${arrow.y}`}
          position={[ARROW_X, tangled ? HIDDEN_Y : arrow.y, 0]}
          size={[0.1, 0.5, 0.1]}
          color={palette.slate}
          highlighted={highlight.has('calls')}
          reducedMotion={reducedMotion}
        />
      ))}
      {ARROWS.map((arrow) => (
        <Block
          key={`head-${arrow.y}`}
          position={[ARROW_X, tangled ? HIDDEN_Y : arrow.y - 0.3, 0]}
          size={[0.4, 0.1, 0.4]}
          color={palette.slate}
          highlighted={highlight.has('calls')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A pass-through: a rod from presentation straight down to data, through the glass application block */}
      <Block
        position={passThrough ? [0, 2.4, 0] : [0, HIDDEN_Y, 0]}
        size={[0.12, 2.4, 0.12]}
        color={palette.slate}
        highlighted={highlight.has('pass-through')}
        reducedMotion={reducedMotion}
      />

      {/* Oat milk: one pink rod through every floor, in front of the right-hand blocks */}
      <Block
        position={oatMilk ? [2.2, 2.4, 0.95] : [2.2, HIDDEN_Y - 2, 0.95]}
        size={[0.2, 4.2, 0.2]}
        color={palette.pink}
        highlighted={highlight.has('oat-milk')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
