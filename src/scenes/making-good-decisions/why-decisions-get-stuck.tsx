import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './why-decisions-get-stuck.meta';

/**
 * Making Good Decisions · Why Decisions Get Stuck — the Cynefin framework as four coloured squares on the floor:
 * complex (back left), complicated (back right), chaotic (front left) and clear (front right), with confusion in the
 * middle. The brunch decision starts as one block in the middle, examples appear in each context, and finally the
 * decision splits into three pieces on clear, complicated and complex.
 */

const TILE: Vec3 = [2.6, 0.1, 2.6];
const PERSON: Vec3 = [0.45, 1.5, 0.45];
const HIDDEN_Y = -0.8;
const OFFSET = 1.4;

type Context = 'complex' | 'complicated' | 'chaotic' | 'clear';

const CONTEXTS: { id: Context; at: [number, number]; color: string }[] = [
  { id: 'complex', at: [-OFFSET, -OFFSET], color: palette.pink },
  { id: 'complicated', at: [OFFSET, -OFFSET], color: palette.yellow },
  { id: 'chaotic', at: [-OFFSET, OFFSET], color: palette.orange },
  { id: 'clear', at: [OFFSET, OFFSET], color: palette.teal },
];

/** The brunch decision's three parts, and where each goes once sorted. */
const PIECES: { id: string; sorted: Vec3 }[] = [
  { id: 'hygiene', sorted: [OFFSET + 0.5, 0.3, OFFSET + 0.5] },
  { id: 'oven-part', sorted: [OFFSET + 0.5, 0.3, -OFFSET - 0.5] },
  { id: 'demand', sorted: [-OFFSET - 0.5, 0.3, -OFFSET - 0.5] },
];

const PROBES: Vec3[] = [
  [-OFFSET - 0.6, 0.2, -OFFSET + 0.3],
  [-OFFSET, 0.2, -OFFSET + 0.3],
  [-OFFSET + 0.6, 0.2, -OFFSET + 0.3],
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const sorted = stepId === 'sort-the-decision';
  const examplesRight = stepId === 'clear-and-complicated';
  const examplesLeft = stepId === 'complex-and-chaotic';

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The four Cynefin contexts */}
      {CONTEXTS.map((c) => (
        <Block
          key={c.id}
          position={[c.at[0], 0.05, c.at[1]]}
          size={TILE}
          color={c.color}
          highlighted={highlight.has(c.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Confusion: a small square where the four meet */}
      <Block
        position={[0, 0.1, 0]}
        size={[0.9, 0.12, 0.9]}
        color={palette.violet}
        highlighted={highlight.has('confusion')}
        reducedMotion={reducedMotion}
      />

      {/* The brunch decision, whole until it's sorted */}
      <Block
        position={[0, sorted ? HIDDEN_Y : 0.6, 0]}
        size={[0.8, 0.8, 0.8]}
        color={palette.violet}
        highlighted={!sorted && highlight.has('decision')}
        reducedMotion={reducedMotion}
      />
      {PIECES.map((piece) => (
        <Block
          key={piece.id}
          position={sorted ? piece.sorted : [0, HIDDEN_Y, 0]}
          size={[0.45, 0.45, 0.45]}
          color={palette.violet}
          highlighted={sorted && highlight.has('pieces')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Clear: a milk block. Complicated: an oven block. */}
      <Block
        position={[OFFSET - 0.4, examplesRight ? 0.35 : HIDDEN_Y, OFFSET - 0.3]}
        size={[0.4, 0.6, 0.4]}
        color={palette.slate}
        highlighted={examplesRight && highlight.has('milk')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[OFFSET - 0.3, examplesRight ? 0.5 : HIDDEN_Y, -OFFSET + 0.2]}
        size={[0.9, 0.9, 0.7]}
        color={palette.slate}
        highlighted={examplesRight && highlight.has('oven')}
        reducedMotion={reducedMotion}
      />

      {/* Complex: three small probes. Chaotic: a flat puddle. */}
      {PROBES.map((p, i) => (
        <Block
          key={`probe-${i}`}
          position={examplesLeft ? p : [p[0], HIDDEN_Y, p[2]]}
          size={[0.3, 0.3, 0.3]}
          color={palette.violet}
          highlighted={examplesLeft && highlight.has('probes')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[-OFFSET, examplesLeft ? 0.14 : HIDDEN_Y, OFFSET]}
        size={[1.6, 0.06, 1.2]}
        color={palette.slate}
        opacity={0.6}
        highlighted={examplesLeft && highlight.has('flood')}
        reducedMotion={reducedMotion}
      />

      {/* You, at the front */}
      <Block
        position={[0, PERSON[1] / 2, 3.6]}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
