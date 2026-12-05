import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './access-control.meta';

/**
 * Secure Coding · Access Control — an ownership check. Sam shows a login badge and the login door opens
 * (authentication). Sam asks for Priya's order 2 and it slides straight over, then every order does (enumeration).
 * An orange checkpoint rises in front of the counter, with a test robot beside it; now only Sam's own orders reach
 * Sam, and Priya's order is answered with a grey 404 tag. Finally Priya and Martin appear, each with just what they
 * need: Priya her own orders, Martin the kitchen screen.
 */

const ORDER = [
  'who-and-what',
  'exploit-the-order',
  'broken-object-level-authorisation',
  'check-ownership',
  'not-found-not-forbidden',
  'least-privilege',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const SHELF_Y = 1.42;
const HANDED_X = -3.1;

/** The four orders: on the counter at the start, Sam's in teal and Priya's in pink. */
const ORDERS: readonly { id: string; z: number; owner: 'sam' | 'priya'; priyaZ: number }[] = [
  { id: 'order-1', z: -1.65, owner: 'sam', priyaZ: 0 },
  { id: 'order-2', z: -0.55, owner: 'priya', priyaZ: 2.6 },
  { id: 'order-3', z: 0.55, owner: 'sam', priyaZ: 0 },
  { id: 'order-4', z: 1.65, owner: 'priya', priyaZ: 3.3 },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const loggedIn = reached(stepId, 'who-and-what');
  const exploited = stepId === 'exploit-the-order';
  const enumerated = stepId === 'broken-object-level-authorisation';
  const checked = reached(stepId, 'check-ownership');
  const answered = reached(stepId, 'not-found-not-forbidden');
  const everyone = stepId === 'least-privilege';

  function orderPosition(order: (typeof ORDERS)[number]): Vec3 {
    const onShelf: Vec3 = [3.6, SHELF_Y, order.z];
    const handed: Vec3 = [HANDED_X, 0.22, order.z];
    if (exploited) return order.id === 'order-2' ? handed : onShelf;
    if (enumerated) return handed;
    if (everyone && order.owner === 'priya') return [HANDED_X, 0.22, order.priyaZ];
    if (answered && order.owner === 'sam') return handed;
    return onShelf;
  }

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The café's order counter */}
      <Block
        position={[3.6, 0.6, 0]}
        size={[1.6, 1.2, 4.6]}
        color={palette.violet}
        highlighted={highlight.has('counter')}
        reducedMotion={reducedMotion}
      />

      {/* The orders: Sam's 1 and 3 in teal, Priya's 2 and 4 in pink */}
      {ORDERS.map((order) => (
        <Block
          key={order.id}
          position={orderPosition(order)}
          size={[0.44, 0.44, 0.44]}
          color={order.owner === 'sam' ? palette.teal : palette.pink}
          highlighted={highlight.has(order.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Sam: a teal figure on the left */}
      <Block
        position={[-4, 0.45, 0]}
        size={[0.5, 0.9, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('sam')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-4, 1.12, 0]}
        size={[0.36, 0.36, 0.36]}
        color={palette.teal}
        highlighted={highlight.has('sam')}
        reducedMotion={reducedMotion}
      />

      {/* Sam's login badge, the token */}
      <Block
        position={loggedIn ? [-3.65, 0.65, 0.3] : [-4, HIDDEN_Y, 0.3]}
        size={[0.08, 0.3, 0.22]}
        color={palette.yellow}
        highlighted={highlight.has('badge')}
        reducedMotion={reducedMotion}
      />

      {/* The login door: two posts and a panel that slides down once Sam has logged in */}
      {[-1.05, 1.05].map((z) => (
        <Block
          key={`post-${z}`}
          position={[-2.3, 0.8, z * 2.2]}
          size={[0.2, 1.6, 0.2]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[-2.3, loggedIn ? -0.9 : 0.75, 0]}
        size={[0.14, 1.5, 4.4]}
        color={palette.slate}
        highlighted={highlight.has('door')}
        reducedMotion={reducedMotion}
      />

      {/* The ownership check: an orange checkpoint in front of the counter */}
      {[-2.35, 2.35].map((z) => (
        <Block
          key={`checker-${z}`}
          position={[1.4, checked ? 0.65 : HIDDEN_Y, z]}
          size={[0.25, 1.3, 0.25]}
          color={palette.orange}
          highlighted={highlight.has('checker')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[1.4, checked ? 1.4 : HIDDEN_Y, 0]}
        size={[0.25, 0.22, 4.95]}
        color={palette.orange}
        highlighted={highlight.has('checker')}
        reducedMotion={reducedMotion}
      />

      {/* The test robot beside the checkpoint */}
      <Block
        position={checked ? [0.7, 0.35, 3] : [0.7, HIDDEN_Y, 3]}
        size={[0.45, 0.7, 0.35]}
        color={palette.yellow}
        highlighted={highlight.has('robot')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={checked ? [0.7, 0.9, 3] : [0.7, HIDDEN_Y, 3]}
        size={[0.32, 0.32, 0.32]}
        color={palette.yellow}
        highlighted={highlight.has('robot')}
        reducedMotion={reducedMotion}
      />

      {/* The 404 tag Sam gets instead of Priya's order */}
      <Block
        position={answered && !everyone ? [HANDED_X, 0.06, -0.55] : [HANDED_X, HIDDEN_Y, -0.55]}
        size={[0.5, 0.08, 0.4]}
        color={palette.slate}
        highlighted={highlight.has('tag-404')}
        reducedMotion={reducedMotion}
      />

      {/* Priya: a pink figure, beside Sam in the last shot */}
      <Block
        position={everyone ? [-4, 0.45, 2.95] : [-4, HIDDEN_Y, 2.95]}
        size={[0.5, 0.9, 0.5]}
        color={palette.pink}
        highlighted={highlight.has('priya')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={everyone ? [-4, 1.12, 2.95] : [-4, HIDDEN_Y, 2.95]}
        size={[0.36, 0.36, 0.36]}
        color={palette.pink}
        highlighted={highlight.has('priya')}
        reducedMotion={reducedMotion}
      />

      {/* Martin, who runs the café, by the kitchen screen */}
      <Block
        position={everyone ? [3.2, 0.45, -3.6] : [3.2, HIDDEN_Y, -3.6]}
        size={[0.5, 0.9, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('martin')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={everyone ? [3.2, 1.12, -3.6] : [3.2, HIDDEN_Y, -3.6]}
        size={[0.36, 0.36, 0.36]}
        color={palette.orange}
        highlighted={highlight.has('martin')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={everyone ? [4.4, 1, -3.6] : [4.4, HIDDEN_Y, -3.6]}
        size={[0.12, 0.8, 1.2]}
        color={palette.slate}
        highlighted={highlight.has('kitchen')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
