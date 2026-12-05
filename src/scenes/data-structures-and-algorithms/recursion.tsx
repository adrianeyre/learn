import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './recursion.meta';

/**
 * Data Structures & Algorithms · Recursion — the café's nested menu opens one level at a time (Menu, then Drinks
 * and Food, then Food's three groups, then three items in each). On the left, the call stack grows by one block for
 * each call that is waiting: three for Food, Pastries, Croissant; a tall tower that hits the recursion limit; then a
 * single loop with a long to_visit list on the floor instead.
 */

const HIDDEN_Y = -2;
const STACK_X = -4.2;
const FRAME: Vec3 = [1.4, 0.3, 1];
const FRAME_GAP = 0.34;
const TOWER = 12;
const GROUP_X = [1.8, 3, 4.2] as const;
const TO_VISIT = 8;

function frameColours(stepId: string | null): readonly string[] {
  switch (stepId) {
    case 'the-call-stack':
      return [palette.violet, palette.teal, palette.yellow];
    case 'the-recursion-limit':
      return Array.from({ length: TOWER }, () => palette.pink);
    case 'from-recursion-to-a-loop':
    case 'your-turn-depth-as-a-loop':
      return [palette.slate];
    case 'when-to-use-recursion':
      return [palette.violet, palette.violet, palette.teal, palette.yellow];
    default:
      return [];
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const open = stepId !== null;
  const frames = frameColours(stepId);
  const looping = stepId === 'from-recursion-to-a-loop' || stepId === 'your-turn-depth-as-a-loop';
  const tagged = stepId === 'your-turn-depth-as-a-loop';
  const limited = stepId === 'the-recursion-limit';
  const onPath = stepId === 'the-call-stack' && highlight.has('path');
  const shown = (y: number): number => (open ? y : HIDDEN_Y);

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The menu, at the back */}
      <Block
        position={[1.5, 0.6, -3.2]}
        size={[1.6, 1.2, 1]}
        color={palette.violet}
        highlighted={highlight.has('menu')}
        reducedMotion={reducedMotion}
      />

      {/* Its two sections: Drinks (left closed) and Food */}
      <Block
        position={[-0.2, shown(0.4), -1.3]}
        size={[1.2, 0.8, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('sections')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[3, shown(0.4), -1.3]}
        size={[1.2, 0.8, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('sections') || onPath}
        reducedMotion={reducedMotion}
      />

      {/* Food's three groups: Pastries, Sandwiches and Cakes */}
      {GROUP_X.map((x, g) => (
        <Block
          key={`group-${g}`}
          position={[x, shown(0.3), 0.6]}
          size={[0.9, 0.6, 0.6]}
          color={palette.teal}
          highlighted={highlight.has('groups') || (onPath && g === 0)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Three items in each group: the base case */}
      {GROUP_X.flatMap((x, g) =>
        [-0.32, 0, 0.32].map((dx, i) => (
          <Block
            key={`item-${g}-${i}`}
            position={[x + dx, shown(0.13), 2.1]}
            size={[0.24, 0.26, 0.24]}
            color={palette.yellow}
            highlighted={highlight.has('items') || (onPath && g === 0 && i === 0)}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* The call stack: one block per call that is waiting */}
      {Array.from({ length: TOWER }, (_, i) => (
        <Block
          key={`frame-${i}`}
          position={i < frames.length ? [STACK_X, FRAME[1] / 2 + i * FRAME_GAP, 0] : [STACK_X, HIDDEN_Y, 0]}
          size={FRAME}
          color={frames[i] ?? palette.slate}
          highlighted={highlight.has('frames') && i < frames.length}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The recursion limit: a bar above the call stack */}
      <Block
        position={limited ? [STACK_X, FRAME[1] / 2 + TOWER * FRAME_GAP + 0.1, 0] : [STACK_X, HIDDEN_Y, 0]}
        size={[1.9, 0.12, 1.4]}
        color={palette.orange}
        highlighted={highlight.has('limit')}
        reducedMotion={reducedMotion}
      />

      {/* to_visit: the loop's own stack, an ordinary list along the floor */}
      {Array.from({ length: TO_VISIT }, (_, i) => (
        <Block
          key={`visit-${i}`}
          position={looping ? [-6.3 + i * 0.8, 0.2, 3.2] : [-6.3 + i * 0.8, HIDDEN_Y, 3.2]}
          size={[0.6, 0.4, 0.6]}
          color={palette.teal}
          highlighted={highlight.has('to-visit')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* For depth_loop, each entry carries its level */}
      {Array.from({ length: TO_VISIT }, (_, i) => (
        <Block
          key={`level-${i}`}
          position={tagged ? [-6.3 + i * 0.8 + 0.18, 0.5, 3.45] : [-6.3 + i * 0.8, HIDDEN_Y, 3.2]}
          size={[0.2, 0.2, 0.08]}
          color={palette.orange}
          highlighted={highlight.has('levels')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
