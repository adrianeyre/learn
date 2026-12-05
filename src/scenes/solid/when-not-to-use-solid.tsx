import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './when-not-to-use-solid.meta';

/**
 * SOLID Principles · When Not to Use SOLID — a small script with its sign above it. Layers of indirection wrap
 * around it (two, then six), then are stripped away again. Three copies of one need show the rule of three, and
 * at the end the simple script stands beside the café's ordering code, where SOLID earns its place.
 */

const SCRIPT_SIZE = 0.8;
const LAYER_COLORS = [palette.violet, palette.orange, palette.pink, palette.violet, palette.orange, palette.pink];

const LAYERS_FOR_STEP: Readonly<Record<string, number>> = {
  'principles-cost-something': 2,
  'over-engineered-sign': 6,
};

/** The café ordering code's parts, split up with one job each. */
const CAFE_PARTS: readonly { at: Vec3; color: string }[] = [
  { at: [2, 0.45, 0], color: palette.teal },
  { at: [3.1, 0.45, 0], color: palette.violet },
  { at: [4.2, 0.45, 0], color: palette.orange },
  { at: [2, 0.45, -1.1], color: palette.pink },
  { at: [3.1, 0.45, -1.1], color: palette.yellow },
  { at: [4.2, 0.45, -1.1], color: palette.teal },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const layers = stepId !== null ? (LAYERS_FOR_STEP[stepId] ?? 0) : 0;
  const ruleOfThree = stepId === 'rule-of-three';
  const earns = stepId === 'when-solid-earns-its-place';
  // The script moves left to make room for the café's parts at the end.
  const scriptX = earns ? -2.4 : 0;
  const scriptAt: Vec3 = [scriptX, SCRIPT_SIZE / 2 + 0.1, 0];
  const signY = layers > 0 ? 1.4 + layers * 0.45 : 1.6;

  return (
    <>
      <Lights />
      <Floor />

      {/* The window sign script */}
      <Block
        position={scriptAt}
        size={[SCRIPT_SIZE, SCRIPT_SIZE, SCRIPT_SIZE]}
        color={palette.teal}
        highlighted={highlight.has('script')}
        reducedMotion={reducedMotion}
      />
      {/* The sign it prints, always the same */}
      <Block
        position={[scriptX, signY, 0]}
        size={[1.4, 0.5, 0.1]}
        color={palette.yellow}
        highlighted={highlight.has('sign')}
        reducedMotion={reducedMotion}
      />

      {/* Layers of indirection, one inside another */}
      {Array.from({ length: layers }, (_, i) => {
        const size = SCRIPT_SIZE + 0.45 * (i + 1);
        return (
          <Block
            key={`layer-${i}`}
            position={[0, size / 2 + 0.1, 0]}
            size={[size, size, size]}
            color={LAYER_COLORS[i]!}
            opacity={0.28}
            highlighted={highlight.has('layers')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The rule of three: the same need, met three times */}
      {ruleOfThree
        ? [1.6, 2.5, 3.4].map((x, i) => (
            <Block
              key={`need-${i}`}
              position={[x, 0.35, 0]}
              size={[0.5, 0.5, 0.5]}
              color={palette.orange}
              highlighted={i === 2 && highlight.has('third')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* The café ordering code, where SOLID earns its place */}
      {earns
        ? CAFE_PARTS.map((part, i) => (
            <Block
              key={`cafe-${i}`}
              position={part.at}
              size={[0.8, 0.8, 0.8]}
              color={part.color}
              highlighted={highlight.has('cafe-parts')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
