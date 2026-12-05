import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './the-monolith.meta';

/**
 * Software Architecture Styles · The Monolith — the whole café app as one glass box with its four layers inside.
 * Clients send every request into the one box; a row of tests lights up together; when it grows, the whole box is
 * copied to scale and people crowd round it; last, two thin walls inside mark where it could be split later.
 */

const HIDDEN_Y = -3;
const TEST_GREEN = '#3fae5a';
const BOX: Vec3 = [5.4, 3.2, 2.6];
const BOX_Y = 1.65;
const COPY_X = 6.2;

const LAYERS: { y: number; color: string }[] = [
  { y: 2.8, color: palette.violet },
  { y: 2.1, color: palette.orange },
  { y: 1.4, color: palette.teal },
  { y: 0.7, color: palette.yellow },
];
const SLAB: Vec3 = [4.6, 0.5, 1.8];

const CLIENTS_X = [-2.2, 0, 2.2];
const TESTS_X = Array.from({ length: 11 }, (_, i) => -2.5 + i * 0.5);
const CROWD: Vec3[] = [
  [-3.1, 0.35, 1.2],
  [-3.1, 0.35, -0.6],
  [3.1, 0.35, 1.2],
  [3.1, 0.35, -0.6],
  [-1.6, 0.35, 1.9],
  [-0.5, 0.35, 2],
  [0.6, 0.35, 1.9],
  [1.7, 0.35, 2],
];

/** One glass box with its four layers inside, at a given x. */
function Monolith({
  x,
  shown,
  boxLit,
  layersLit,
  reducedMotion,
}: {
  x: number;
  shown: boolean;
  boxLit: boolean;
  layersLit: boolean;
  reducedMotion: boolean;
}) {
  const lift = shown ? 0 : HIDDEN_Y - 2;
  return (
    <>
      {LAYERS.map((layer) => (
        <Block
          key={`${x}-${layer.y}`}
          position={[x, layer.y + lift, 0]}
          size={SLAB}
          color={layer.color}
          highlighted={layersLit}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[x, BOX_Y + lift, 0]}
        size={BOX}
        color={palette.slate}
        opacity={0.2}
        highlighted={boxLit}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const clientsShown = stepId === 'simple-to-run-and-deploy';
  const testsShown = stepId === 'simple-to-test-and-change';
  const grown = stepId === 'when-it-hurts';
  const seamsShown = stepId === 'monolith-first';

  return (
    <>
      <Lights />
      <Floor size={grown ? 24 : 16} />

      {/* The café: one box, plus two whole copies when it has to scale */}
      <Monolith
        x={0}
        shown
        boxLit={highlight.has('monolith')}
        layersLit={highlight.has('layers')}
        reducedMotion={reducedMotion}
      />
      {[-COPY_X, COPY_X].map((x) => (
        <Monolith
          key={x}
          x={x}
          shown={grown}
          boxLit={highlight.has('copies')}
          layersLit={false}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Clients, and a request rod from each into the one box */}
      {CLIENTS_X.map((x) => (
        <Block
          key={`client-${x}`}
          position={[x, clientsShown ? 0.3 : HIDDEN_Y, 3.6]}
          size={[0.9, 0.6, 0.5]}
          color={palette.pink}
          highlighted={highlight.has('clients')}
          reducedMotion={reducedMotion}
        />
      ))}
      {CLIENTS_X.map((x) => (
        <Block
          key={`request-${x}`}
          position={[x, clientsShown ? 0.3 : HIDDEN_Y, 2.35]}
          size={[0.08, 0.08, 2]}
          color={palette.slate}
          highlighted={highlight.has('clients')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The tests: one row, run together */}
      {TESTS_X.map((x) => (
        <Block
          key={`test-${x}`}
          position={[x, testsShown ? 0.2 : HIDDEN_Y, 1.8]}
          size={[0.32, 0.32, 0.32]}
          color={TEST_GREEN}
          highlighted={highlight.has('tests')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Many people working in the one block */}
      {CROWD.map((at) => (
        <Block
          key={`person-${at.join(',')}`}
          position={grown ? at : [at[0], HIDDEN_Y, at[2]]}
          size={[0.35, 0.7, 0.35]}
          color={palette.pink}
          highlighted={highlight.has('crowd')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Seams inside: lines to split along later */}
      {[-0.8, 0.8].map((x) => (
        <Block
          key={`seam-${x}`}
          position={[x, seamsShown ? BOX_Y : HIDDEN_Y - 2, 0]}
          size={[0.06, 3, 2.2]}
          color={palette.slate}
          highlighted={highlight.has('seams')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
