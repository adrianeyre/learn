import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './repositories-and-domain-services.meta';

/**
 * Domain-Driven Design · Repositories & Domain Services — whole Order trays are heaped by the till, then
 * kept on a librarian's shelf, one numbered slot each, and tray 2 is fetched out whole. Beside the shelf, a
 * service desk uses the stockroom crate and the supplier's catalogue to write a Purchase Order.
 */

const CUP = '#f4efe6';
const CRATE = '#a77b55';

const HEAP: Vec3[] = [
  [-1.6, 0.1, 0.7],
  [-1.5, 0.32, 0.6],
  [-1.7, 0.54, 0.75],
];
const SHELF_Y = [0.55, 1.35, 2.15];
const ON_SHELF = new Set(['repositories', 'work-no-one-owns', 'not-everything-is-a-service']);
const DESK_SHOWN = new Set(['work-no-one-owns', 'not-everything-is-a-service']);

function trayAt(index: number, stepId: string | null): Vec3 {
  if (stepId === null || !ON_SHELF.has(stepId)) return HEAP[index] ?? [0, 0, 0];
  // Tray 2 (index 1) is fetched: slid out of its slot towards the viewer.
  const pulled = index === 1;
  return [0, SHELF_Y[index] ?? 0, pulled ? 0.2 : -1];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const onShelf = stepId !== null && ON_SHELF.has(stepId);
  const deskShown = stepId !== null && DESK_SHOWN.has(stepId);

  return (
    <>
      <Lights />
      <Floor />

      {/* The till */}
      <Block
        position={[-3.2, 0.6, 0.6]}
        size={[1.2, 1.2, 1]}
        color={palette.slate}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />

      {/* The shelf: two uprights and three shelves, one slot per Order */}
      {onShelf && (
        <>
          {[-1.05, 1.05].map((x) => (
            <Block
              key={`upright-${x}`}
              position={[x, 1.3, -1]}
              size={[0.12, 2.6, 1.2]}
              color={palette.slate}
              highlighted={highlight.has('shelf')}
              reducedMotion={reducedMotion}
            />
          ))}
          {SHELF_Y.map((y) => (
            <Block
              key={`board-${y}`}
              position={[0, y - 0.1, -1]}
              size={[2, 0.06, 1.2]}
              color={palette.slate}
              highlighted={highlight.has('shelf')}
              reducedMotion={reducedMotion}
            />
          ))}

          {/* The librarian beside the shelf */}
          <Block
            position={[-1.7, 0.6, -0.4]}
            size={[0.5, 1.2, 0.4]}
            color={palette.teal}
            highlighted={highlight.has('librarian')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[-1.7, 1.4, -0.4]}
            size={[0.36, 0.36, 0.36]}
            color={palette.teal}
            reducedMotion={reducedMotion}
          />
        </>
      )}

      {/* Three whole Orders: each a tray with a cup on it */}
      {[0, 1, 2].map((i) => {
        const at = trayAt(i, stepId);
        return (
          <group key={`tray-${i}`}>
            <Block
              position={at}
              size={[1.6, 0.14, 1]}
              color={palette.violet}
              highlighted={highlight.has('trays') || (i === 1 && highlight.has('tray-2'))}
              reducedMotion={reducedMotion}
            />
            <Block
              position={[at[0] - 0.3 + i * 0.25, at[1] + 0.22, at[2]]}
              size={[0.26, 0.3, 0.26]}
              color={CUP}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* The service desk, between the stockroom crate and the supplier's catalogue */}
      {deskShown && (
        <>
          <Block
            position={[3.2, 0.5, 0.6]}
            size={[1.6, 1, 0.9]}
            color={palette.orange}
            highlighted={highlight.has('desk')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[3.2, 1.03, 0.6]}
            size={[0.8, 0.04, 0.5]}
            color={palette.yellow}
            highlighted={highlight.has('purchase-order')}
            reducedMotion={reducedMotion}
          />

          {/* The stockroom crate, almost out of croissants */}
          <Block
            position={[5.2, 0.35, -0.5]}
            size={[1.2, 0.7, 1]}
            color={CRATE}
            highlighted={highlight.has('crate')}
            reducedMotion={reducedMotion}
          />
          {[-0.3, 0, 0.3].map((dx) => (
            <Block
              key={`croissant-${dx}`}
              position={[5.2 + dx, 0.78, -0.5]}
              size={[0.24, 0.14, 0.18]}
              color={palette.yellow}
              reducedMotion={reducedMotion}
            />
          ))}

          {/* The supplier's catalogue: a closed book */}
          <Block
            position={[5.2, 0.12, 1.6]}
            size={[1, 0.24, 0.7]}
            color={palette.teal}
            highlighted={highlight.has('catalogue')}
            reducedMotion={reducedMotion}
          />
        </>
      )}
    </>
  );
}

export default defineScene({ ...meta, Model });
