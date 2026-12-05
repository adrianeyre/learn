import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './functions.meta';

/**
 * Bash Scripting · Functions — the café's sales report as a tall stack of line
 * slabs (two orange ones repeat the same sum). A violet function box appears and
 * a yellow call slab runs it; orange arguments drop in; the box turns to glass
 * to show a teal local inside while the global outside stays put; a value slides
 * out and a status light glows; finally the stack becomes seven small function
 * boxes on a yellow main bar, with identical before and after reports.
 */

const STACK_X = -3;
const LINE: Vec3 = [1.8, 0.2, 1];
const GAP = 0.27;
const LINES = 12;
/** The two lines that both turn pence into pounds. */
const REPEATED = [8, 9];
/** The line that becomes a call to the function. */
const CALL = 5;
const BOX: Vec3 = [0.5, 0.7, 0];
const BOX_SIZE: Vec3 = [1.4, 1.2, 1.2];

/** y of line `i`, where 0 is the top line. */
function lineY(i: number): number {
  return 0.2 + (LINES - 1 - i) * GAP;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const refactored = stepId === 'refactor-the-report';
  const hasFunction = stepId !== null && !refactored;
  const glass = stepId === 'local-variables';

  return (
    <>
      <Lights />
      <Floor />

      {/* The long script: one tall stack of lines */}
      {!refactored
        ? Array.from({ length: LINES }, (_, i) => {
            const repeated = REPEATED.includes(i);
            const isCall = hasFunction && i === CALL;
            return (
              <Block
                key={`line-${i}`}
                position={[STACK_X, lineY(i), 0]}
                size={LINE}
                color={isCall ? palette.yellow : repeated ? palette.orange : palette.slate}
                highlighted={isCall && highlight.has('call')}
                reducedMotion={reducedMotion}
              />
            );
          })
        : null}

      {/* One function box */}
      {hasFunction ? (
        <Block
          position={BOX}
          size={BOX_SIZE}
          color={palette.violet}
          opacity={glass ? 0.3 : 1}
          highlighted={highlight.has('function')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Arguments dropping in at the top */}
      {stepId === 'function-arguments'
        ? [0, 1, 2].map((i) => (
            <Block
              key={`arg-${i}`}
              position={[BOX[0] - 0.45 + i * 0.45, 1.65, 0]}
              size={[0.3, 0.3, 0.3]}
              color={palette.orange}
              highlighted={highlight.has('args')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* A local inside the glass box, and the script's own variable outside */}
      {glass ? (
        <>
          <Block
            position={[BOX[0], BOX[1], 0]}
            size={[0.4, 0.4, 0.4]}
            color={palette.teal}
            highlighted={highlight.has('local')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[BOX[0], 0.2, 1.4]}
            size={[0.4, 0.4, 0.4]}
            color={palette.orange}
            highlighted={highlight.has('global')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* A printed value sliding out, and the return status light on top */}
      {stepId === 'return-values' ? (
        <>
          <Block
            position={[BOX[0] + 1.6, BOX[1], 0]}
            size={[0.5, 0.4, 0.5]}
            color={palette.teal}
            highlighted={highlight.has('value')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[BOX[0], BOX[1] + 0.75, 0]}
            size={[0.3, 0.3, 0.3]}
            color={palette.teal}
            highlighted={highlight.has('status')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[BOX[0] + 0.5, BOX[1] + 0.75, 0]}
            size={[0.3, 0.3, 0.3]}
            color={palette.pink}
            opacity={0.35}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* Refactored: seven small functions above a main bar, and two identical reports */}
      {refactored ? (
        <>
          {Array.from({ length: 7 }, (_, i) => (
            <Block
              key={`fn-${i}`}
              position={[-2.7 + i * 0.75, 0.75, -0.2]}
              size={[0.55, 0.55, 0.55]}
              color={palette.violet}
              highlighted={highlight.has('functions')}
              reducedMotion={reducedMotion}
            />
          ))}
          <Block
            position={[-0.45, 0.15, 0.8]}
            size={[5.4, 0.2, 0.6]}
            color={palette.yellow}
            highlighted={highlight.has('main')}
            reducedMotion={reducedMotion}
          />
          {[3, 4.2].map((x) => (
            <Block
              key={`report-${x}`}
              position={[x, 0.8, 0]}
              size={[0.9, 1.4, 0.15]}
              color={palette.teal}
              highlighted={highlight.has('same')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
