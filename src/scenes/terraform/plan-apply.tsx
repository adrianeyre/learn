import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './plan-apply.meta';

/**
 * Terraform · Plan & Apply — six stepping stones along the front, one for each command in the everyday loop, and a
 * violet file whose crooked layers fmt lines up. Apply raises the café at the back (the menu container, and the
 * orders container and its volume on their network); four blocks stand for a plan's symbols; the risky rename shows
 * an empty replacement volume beside the full one; destroy sinks the whole café.
 */

const BELOW = -1.5;

const STONES: { id: string; x: number; color: string }[] = [
  { id: 'init', x: -3.75, color: palette.violet },
  { id: 'fmt', x: -2.25, color: palette.violet },
  { id: 'validate', x: -0.75, color: palette.teal },
  { id: 'plan', x: 0.75, color: palette.teal },
  { id: 'apply', x: 2.25, color: palette.orange },
  { id: 'destroy', x: 3.75, color: palette.pink },
];

// orders.tf: three layers, crooked until fmt lines them up.
const FILE_LAYERS: { y: number; crooked: number }[] = [
  { y: 0.2, crooked: 0.35 },
  { y: 0.55, crooked: -0.3 },
  { y: 0.9, crooked: 0.2 },
];

// A plan's symbols: + create, ~ update in place, - destroy, -/+ replace.
const SYMBOLS: { x: number; color: string }[] = [
  { x: -1.5, color: palette.teal },
  { x: -0.5, color: palette.yellow },
  { x: 0.5, color: palette.pink },
  { x: 1.5, color: palette.orange },
];

const MENU: Vec3 = [-0.6, 0.6, -2.6];
const NETWORK: Vec3 = [2.6, 0.05, -2.6];
const ORDERS: Vec3 = [2, 0.6, -2.6];
const VOLUME: Vec3 = [3.3, 0.45, -2.6];
const REPLACEMENT: Vec3 = [4.5, 0.45, -2.6];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const tidy = stepId !== null && stepId !== 'the-everyday-loop';
  const cafe = stepId === 'validate-plan-apply' || stepId === 'read-a-plan' || stepId === 'spot-the-risky-change';
  const symbols = stepId === 'read-a-plan';
  const risky = stepId === 'spot-the-risky-change';
  const lifted = (at: Vec3, shown: boolean): Vec3 => (shown ? at : [at[0], BELOW, at[2]]);

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The everyday loop: six stepping stones */}
      {STONES.map((stone) => (
        <Block
          key={stone.id}
          position={[stone.x, 0.1, 2.6]}
          size={[1.1, 0.2, 0.9]}
          color={stone.color}
          highlighted={highlight.has('loop') || highlight.has(stone.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* orders.tf: crooked layers that fmt lines up */}
      {FILE_LAYERS.map((layer) => (
        <Block
          key={`layer-${layer.y}`}
          position={[-3.6 + (tidy ? 0 : layer.crooked), layer.y, -1.2]}
          size={[1.4, 0.28, 0.9]}
          color={palette.violet}
          highlighted={highlight.has('file')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The café: the menu container, and the orders store on its network with its volume */}
      <Block
        position={lifted(MENU, cafe)}
        size={[1.4, 1.2, 1.1]}
        color={palette.teal}
        highlighted={highlight.has('cafe')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={lifted(NETWORK, cafe)}
        size={[2.8, 0.1, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('cafe')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={lifted(ORDERS, cafe)}
        size={[1, 1, 1]}
        color={palette.orange}
        highlighted={highlight.has('cafe') || highlight.has('orders')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={lifted(VOLUME, cafe)}
        size={[0.8, 0.7, 0.8]}
        color={palette.yellow}
        highlighted={highlight.has('cafe') || highlight.has('volume')}
        reducedMotion={reducedMotion}
      />
      {/* The replacement the risky rename would make: an empty volume */}
      <Block
        position={lifted(REPLACEMENT, risky)}
        size={[0.8, 0.7, 0.8]}
        color={palette.pink}
        opacity={0.45}
        reducedMotion={reducedMotion}
      />

      {/* A plan's four symbols */}
      {SYMBOLS.map((symbol) => (
        <Block
          key={`symbol-${symbol.color}`}
          position={symbols ? [symbol.x, 0.35, 1] : [symbol.x, BELOW, 1]}
          size={[0.6, 0.6, 0.6]}
          color={symbol.color}
          highlighted={highlight.has('symbols')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
