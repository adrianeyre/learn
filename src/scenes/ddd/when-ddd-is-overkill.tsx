import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './when-ddd-is-overkill.meta';

/**
 * Domain-Driven Design · When DDD Is Overkill — the Learn Café on the left, a purple base holding its
 * three bounded contexts, and a tiny market tea stall on the right with a teapot and a notebook. The
 * contexts lift apart to show what DDD costs, then Ordering (the core) grows tall while Loyalty and
 * Supplies stay small, and a grey card machine (generic) sits beside them.
 */

const CAFE_X = -2.5;
const STALL_X = 3.5;
const BASE_TOP = 0.3;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const exploded = stepId === 'what-ddd-costs';
  const sized = stepId === 'core-supporting-generic' || stepId === 'signs-ddd-fits' || stepId === 'where-next';
  const lift = exploded ? 0.5 : 0;
  const orderingHeight = sized ? 2.2 : 1;
  const smallHeight = 0.8;

  const ordering: Vec3 = [CAFE_X - 0.8, BASE_TOP + orderingHeight / 2 + lift, 0];
  const loyalty: Vec3 = [CAFE_X + 0.6, BASE_TOP + smallHeight / 2 + lift * 1.6, -0.5];
  const supplies: Vec3 = [CAFE_X + 0.6, BASE_TOP + smallHeight / 2 + lift * 2.2, 0.6];

  return (
    <>
      <Lights />
      <Floor />

      {/* The Learn Café: a purple base holding its bounded contexts */}
      <Block
        position={[CAFE_X, BASE_TOP / 2, 0]}
        size={[3.4, BASE_TOP, 2.6]}
        color={palette.violet}
        highlighted={highlight.has('cafe')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={ordering}
        size={[1.3, orderingHeight, 1.6]}
        color={palette.orange}
        highlighted={highlight.has('ordering')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={loyalty}
        size={[1, smallHeight, 0.9]}
        color={palette.pink}
        highlighted={highlight.has('loyalty')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={supplies}
        size={[1, smallHeight, 0.9]}
        color={palette.teal}
        highlighted={highlight.has('supplies')}
        reducedMotion={reducedMotion}
      />

      {/* The card machine: a generic subdomain, bought rather than built */}
      <Block
        position={sized ? [CAFE_X + 2.2, 0.25, 1] : [CAFE_X + 2.2, -0.6, 1]}
        size={[0.4, 0.5, 0.3]}
        color={palette.slate}
        highlighted={highlight.has('card-machine')}
        reducedMotion={reducedMotion}
      />

      {/* The market tea stall: a small table, a teapot and a notebook */}
      <Block
        position={[STALL_X, 0.62, 0]}
        size={[1.4, 0.08, 0.9]}
        color={palette.slate}
        highlighted={highlight.has('stall')}
        reducedMotion={reducedMotion}
      />
      {[-0.6, 0.6].flatMap((dx) =>
        [-0.35, 0.35].map((dz) => (
          <Block
            key={`leg-${dx}-${dz}`}
            position={[STALL_X + dx, 0.29, dz]}
            size={[0.08, 0.58, 0.08]}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />
        )),
      )}
      <Block
        position={[STALL_X - 0.3, 0.84, 0]}
        size={[0.36, 0.36, 0.36]}
        color="#dff4ff"
        reducedMotion={reducedMotion}
      />
      <Block
        position={[STALL_X + 0.35, 0.68, 0.1]}
        size={[0.4, 0.04, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('notebook')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
