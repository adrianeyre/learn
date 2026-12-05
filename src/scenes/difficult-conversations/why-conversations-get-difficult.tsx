import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './why-conversations-get-difficult.meta';

/**
 * Difficult Conversations · Why Conversations Get Difficult — you and Rosa face each other across three layers: the
 * what-happened conversation (orange, front), the feelings conversation (yellow, middle) and the identity
 * conversation (teal, back). Each layer's blocks rise as the Lesson reaches it, and at the end a bridge crosses all
 * three: the learning stance.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const LAYER: Vec3 = [5, 0.12, 1.2];
const SMALL: Vec3 = [0.45, 0.45, 0.45];
const HIDDEN_Y = -0.6;
const SHOWN_Y = LAYER[1] + SMALL[1] / 2;

/** The three layers, front to back. */
const LAYERS = [
  { id: 'what-happened', z: 1.6, color: palette.orange },
  { id: 'feelings', z: 0, color: palette.yellow },
  { id: 'identity', z: -1.6, color: palette.teal },
] as const;

type LayerId = (typeof LAYERS)[number]['id'];

/** Which Step raises the two blocks on each layer (yours on the left, Rosa's on the right). */
const RAISED_BY: Record<LayerId, string> = {
  'what-happened': 'the-what-happened-conversation',
  feelings: 'the-feelings-conversation',
  identity: 'the-identity-conversation',
};

/** The highlight id for each layer's pair of blocks. */
const PAIR_HIGHLIGHT: Record<LayerId, [string, string]> = {
  'what-happened': ['intent', 'impact'],
  feelings: ['feeling-blocks', 'feeling-blocks'],
  identity: ['identity-blocks', 'identity-blocks'],
};

const ROSA: Vec3 = [3.4, PERSON[1] / 2, 0];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const learning = stepId === 'the-learning-stance';
  const you: Vec3 = [learning ? -2.7 : -3.4, PERSON[1] / 2, 0];

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The three layers */}
      {LAYERS.map((layer) => (
        <Block
          key={layer.id}
          position={[0, LAYER[1] / 2, layer.z]}
          size={LAYER}
          color={layer.color}
          highlighted={highlight.has('layers') || highlight.has(layer.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Each layer's two blocks: yours on the left, Rosa's on the right */}
      {LAYERS.map((layer) =>
        ([-1.2, 1.2] as const).map((x, i) => {
          const raised = stepId === RAISED_BY[layer.id];
          const pairId = i === 0 ? PAIR_HIGHLIGHT[layer.id][0] : PAIR_HIGHLIGHT[layer.id][1];
          return (
            <Block
              key={`${layer.id}-${i}`}
              position={[x, raised ? SHOWN_Y : HIDDEN_Y, layer.z]}
              size={SMALL}
              color={i === 0 ? palette.violet : palette.slate}
              highlighted={raised && highlight.has(pairId)}
              reducedMotion={reducedMotion}
            />
          );
        }),
      )}

      {/* You, and Rosa */}
      <Block
        position={you}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />
      <Block position={ROSA} size={PERSON} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The learning stance: a bridge across all three layers */}
      <Block
        position={[0.35, learning ? 0.5 : HIDDEN_Y, 0]}
        size={[5.6, 0.12, 0.6]}
        color={palette.violet}
        highlighted={learning && highlight.has('bridge')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
