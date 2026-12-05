import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './arrays-heredocs-reading-files.meta';

/**
 * Bash Scripting · Arrays, Here-docs & Reading Files — Saturday's till export as a slab on the left; mapfile fills a
 * row of numbered boxes (the rows array); one order lifts out and splits into five parts with a here-string; named
 * bins (the by_item associative array) fill to 9, 7 and 5; and a here-doc page at the back prints the report.
 */

const EXPORT_X = -3.4;
const SLOTS = 8;
const SLOT_X0 = -1.9;
const SLOT_GAP = 0.42;
const BIN_X0 = 1.9;
const BIN_GAP = 0.7;
/** Orders for Latte, Flat white and Scone on Saturday, shown as stacks. */
const COUNTS = [9, 7, 5];
const PAGE_Z = -1.6;

const ORDER = ['indexed-arrays', 'mapfile', 'here-strings', 'associative-arrays', 'here-docs', 'the-new-report'];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : ORDER.indexOf(stepId);
  const hasSlots = at >= 0;
  const filled = at >= 1;
  const splitting = stepId === 'here-strings';
  const hasBins = at >= 3;
  const hasPage = at >= 4;

  return (
    <>
      <Lights />
      <Floor />

      {/* Saturday's till export: a header line and the orders below it */}
      <Block
        position={[EXPORT_X, 0.5, 0]}
        size={[1, 1, 1.2]}
        color={palette.slate}
        opacity={filled ? 0.6 : 1}
        highlighted={highlight.has('export')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[EXPORT_X, 1.06, 0]}
        size={[1, 0.12, 1.2]}
        color={palette.violet}
        reducedMotion={reducedMotion}
      />

      {/* The rows array: numbered boxes from index 0 */}
      {hasSlots
        ? Array.from({ length: SLOTS }, (_, i) => {
            const end = i === 0 || i === SLOTS - 1;
            const lifted = splitting && i === 0;
            return (
              <Block
                key={`slot-${i}`}
                position={[SLOT_X0 + i * SLOT_GAP, 0.2, 0]}
                size={[0.34, 0.34, 0.6]}
                color={filled && !lifted ? palette.teal : palette.slate}
                opacity={filled && !lifted ? 1 : 0.35}
                highlighted={highlight.has('slots') || (end && (highlight.has('first') || highlight.has('last')))}
                reducedMotion={reducedMotion}
              />
            );
          })
        : null}

      {/* One order split into its five parts by a here-string; the time goes into _ */}
      {splitting
        ? Array.from({ length: 5 }, (_, i) => (
            <Block
              key={`part-${i}`}
              position={[SLOT_X0 + i * 0.5, 1.4, 0]}
              size={[0.38, 0.3, 0.38]}
              color={i === 0 ? palette.slate : palette.orange}
              opacity={i === 0 ? 0.3 : 1}
              highlighted={i > 0 && highlight.has('parts')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* The by_item associative array: one named bin per item, filled with a block per order */}
      {hasBins
        ? COUNTS.map((count, b) => (
            <group key={`bin-${b}`}>
              <Block
                position={[BIN_X0 + b * BIN_GAP, 0.05, 0.6]}
                size={[0.55, 0.1, 0.55]}
                color={palette.yellow}
                highlighted={highlight.has('bins')}
                reducedMotion={reducedMotion}
              />
              {Array.from({ length: count }, (_, i) => (
                <Block
                  key={`count-${b}-${i}`}
                  position={[BIN_X0 + b * BIN_GAP, 0.2 + i * 0.2, 0.6]}
                  size={[0.4, 0.16, 0.4]}
                  color={palette.teal}
                  reducedMotion={reducedMotion}
                />
              ))}
            </group>
          ))
        : null}

      {/* The here-doc: a page of report lines at the back */}
      {hasPage ? (
        <>
          <Block
            position={[0, 1.4, PAGE_Z]}
            size={[2.4, 2.8, 0.12]}
            color={palette.yellow}
            opacity={0.85}
            highlighted={highlight.has('report')}
            reducedMotion={reducedMotion}
          />
          {Array.from({ length: 6 }, (_, i) => (
            <Block
              key={`text-${i}`}
              position={[-0.2, 2.4 - i * 0.36, PAGE_Z + 0.1]}
              size={[i === 0 ? 1.8 : 1.4, 0.12, 0.04]}
              color={palette.slate}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
