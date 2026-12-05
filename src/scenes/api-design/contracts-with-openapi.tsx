import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './contracts-with-openapi.meta';

/**
 * API Design · Contracts with OpenAPI — the café's API on the left, its three clients on the right, and a blue
 * OpenAPI blueprint rising between them. A published copy is pinned in a frame and checked against the API (a tick);
 * the API's Money piece changes shape and the check fails (a cross); finally the blueprint lifts above both sides,
 * as in contract-first design.
 */

const API: Vec3 = [-3.6, 0, 0];
// The till, the kitchen screen and the delivery app.
const CLIENTS: { at: Vec3; color: string }[] = [
  { at: [3.6, 0, -1.8], color: palette.orange },
  { at: [3.6, 0, 0], color: palette.pink },
  { at: [3.6, 0, 1.8], color: palette.teal },
];
const BLUEPRINT = '#4a8fe7';
const FRAME: Vec3 = [-0.8, 0, -2.6];

const BLUEPRINT_UP = new Set([
  'what-a-contract-is',
  'read-the-openapi-document',
  'publish-the-contract',
  'catch-a-breaking-change',
  'contract-first-or-code-first',
]);
const PUBLISHED = new Set(['publish-the-contract', 'catch-a-breaking-change', 'contract-first-or-code-first']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const blueprintUp = stepId !== null && BLUEPRINT_UP.has(stepId);
  const published = stepId !== null && PUBLISHED.has(stepId);
  const broken = stepId === 'catch-a-breaking-change';
  const checked = stepId === 'publish-the-contract';
  const lifted = stepId === 'contract-first-or-code-first';

  // The blueprint lies flat between the two sides, sinks out of sight before it's introduced, and lifts above
  // both sides at the end.
  const sheetY = !blueprintUp ? -0.6 : lifted ? 3 : 0.06;
  const onSheet = (x: number, z: number, h = 0.05): Vec3 => [x, blueprintUp ? sheetY + h : -0.6, z];

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The café's API */}
      <Block
        position={[API[0], 0.8, API[2]]}
        size={[1.8, 1.6, 1.8]}
        color={palette.violet}
        highlighted={highlight.has('api')}
        reducedMotion={reducedMotion}
      />
      {/* Its Money piece: a neat cube that fits the blueprint, or a stretched bar after the breaking change */}
      <Block
        position={broken ? [API[0] + 1.25, 0.9, API[2] + 0.4] : [API[0] + 1.0, 0.45, API[2] + 0.4]}
        size={broken ? [0.9, 0.3, 0.3] : [0.4, 0.4, 0.4]}
        color={palette.yellow}
        highlighted={highlight.has('money')}
        reducedMotion={reducedMotion}
      />

      {/* The clients: till, kitchen screen and delivery app */}
      {CLIENTS.map(({ at, color }) => (
        <Block
          key={`client-${at[2]}`}
          position={[at[0], 0.5, at[2]]}
          size={[1.1, 1, 1.1]}
          color={color}
          highlighted={highlight.has('clients')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The blueprint: the OpenAPI document */}
      <Block
        position={[0, sheetY, 0]}
        size={[2.6, 0.08, 3.4]}
        color={BLUEPRINT}
        highlighted={highlight.has('blueprint')}
        reducedMotion={reducedMotion}
      />
      {/* Paths: one bar for each URL, on the top half */}
      {[-1.3, -0.95, -0.6, -0.25].map((z) => (
        <Block
          key={`path-${z}`}
          position={onSheet(0, z)}
          size={[2, 0.04, 0.18]}
          color="#f4f7ff"
          highlighted={highlight.has('paths')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* Schemas: one tile for each shape, on the bottom half; the first is Money */}
      {[-0.75, 0, 0.75].flatMap((x) =>
        [0.55, 1.2].map((z) => (
          <Block
            key={`schema-${x}-${z}`}
            position={onSheet(x, z)}
            size={[0.5, 0.06, 0.45]}
            color={x === -0.75 && z === 0.55 ? palette.yellow : '#dbe7ff'}
            highlighted={highlight.has('schemas')}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* The published contract: a copy pinned in a frame */}
      <Block
        position={[FRAME[0], published ? 1.2 : -1.5, FRAME[2]]}
        size={[1.7, 1.7, 0.12]}
        color={palette.slate}
        highlighted={highlight.has('published')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[FRAME[0], published ? 1.2 : -1.5, FRAME[2] + 0.08]}
        size={[1.4, 1.4, 0.06]}
        color={BLUEPRINT}
        highlighted={highlight.has('published')}
        reducedMotion={reducedMotion}
      />

      {/* The contract test: a bar of light from the API to the frame */}
      <Block
        position={[(API[0] + FRAME[0]) / 2 + 0.3, published ? 1.1 : -1, FRAME[2] + 0.6]}
        size={[2.2, 0.08, 0.08]}
        color={palette.yellow}
        highlighted={highlight.has('check')}
        reducedMotion={reducedMotion}
        opacity={0.8}
      />
      {/* A tick when every promise is kept */}
      <Block
        position={[FRAME[0], checked ? 2.5 : -1, FRAME[2]]}
        size={[0.5, 0.5, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('check')}
        reducedMotion={reducedMotion}
      />
      {/* A cross when one is broken */}
      <Block
        position={[FRAME[0], broken ? 2.5 : -1, FRAME[2]]}
        size={[0.55, 0.55, 0.55]}
        color={palette.pink}
        highlighted={highlight.has('cross')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
