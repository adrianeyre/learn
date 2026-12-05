import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './loops.meta';

/**
 * Bash Scripting · Loops: a grey belt runs through a violet loop block. Items queue on the belt: two payment words,
 * six till exports and a range of numbers; a yellow test gate before the loop for while; 24 pink word pieces from
 * $(cat file); 8 whole teal line slabs from while read, one split into three fields; and faded skipped lines with a
 * pink break wall.
 */

const LOOP_X = 0;
const BELT_Y = 0.05;
/** The stock list's 8 lines, from the top: comment, header, then six items. Oat milk is index 4, scones index 6. */
const LINES = 8;
const OAT = 4;
const SCONES = 6;

/** x of queue slot `i`, counting back from the loop along the belt to the left. */
function slotX(i: number, gap = 0.55): number {
  return LOOP_X - 1.1 - i * gap;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  return (
    <>
      <Lights />
      <Floor />

      {/* The belt and the loop */}
      <Block position={[0, BELT_Y, 0]} size={[9, 0.1, 0.9]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[LOOP_X, 0.6, 0]}
        size={[0.9, 1.1, 1.2]}
        color={palette.violet}
        opacity={0.85}
        highlighted={highlight.has('body')}
        reducedMotion={reducedMotion}
      />

      {/* for over a list: card and cash */}
      {stepId === 'for-over-a-list'
        ? [0, 1].map((i) => (
            <Block
              key={`word-${i}`}
              position={[slotX(i, 0.7), 0.35, 0]}
              size={[0.5, 0.5, 0.5]}
              color={palette.orange}
              highlighted={highlight.has('items')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* A glob of six till exports, and a range of three numbers in front */}
      {stepId === 'globs-and-ranges' ? (
        <>
          {Array.from({ length: 6 }, (_, i) => (
            <Block
              key={`file-${i}`}
              position={[slotX(i), 0.3, 0]}
              size={[0.35, 0.4, 0.5]}
              color={palette.teal}
              highlighted={highlight.has('files')}
              reducedMotion={reducedMotion}
            />
          ))}
          {[0, 1, 2].map((i) => (
            <Block
              key={`num-${i}`}
              position={[slotX(i), 0.2, 1.3]}
              size={[0.3, 0.3, 0.3]}
              color={palette.yellow}
              highlighted={highlight.has('numbers')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}

      {/* while: a test gate before the loop, and one cup left */}
      {stepId === 'while-and-until' ? (
        <>
          <Block
            position={[LOOP_X - 1.1, 0.6, 0]}
            size={[0.2, 1.2, 1.2]}
            color={palette.yellow}
            highlighted={highlight.has('test')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[slotX(1), 0.25, 0]}
            size={[0.3, 0.4, 0.3]}
            color={palette.orange}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* The trap: 24 pink word pieces, three of them from the oat milk line */}
      {stepId === 'the-cat-trap'
        ? Array.from({ length: 24 }, (_, i) => {
            const row = Math.floor(i / 8);
            const col = i % 8;
            const oat = i >= 17 && i <= 19;
            return (
              <Block
                key={`piece-${i}`}
                position={[LOOP_X + 1.0 + col * 0.42, 0.22 + row * 0.3, -0.25 + row * 0.25]}
                size={[0.3, 0.22, 0.22]}
                color={palette.pink}
                highlighted={oat && highlight.has('pieces')}
                reducedMotion={reducedMotion}
              />
            );
          })
        : null}

      {/* Whole lines: 8 teal slabs past the loop; oat milk split into three fields */}
      {stepId === 'while-read' || stepId === 'break-and-continue'
        ? Array.from({ length: LINES }, (_, i) => {
            const x = LOOP_X + 0.9 + (i % 4) * 0.95;
            const z = i < 4 ? -0.25 : 0.55;
            const skipped = stepId === 'break-and-continue' && i < 2;
            const notRead = stepId === 'break-and-continue' && i > SCONES;
            if (stepId === 'while-read' && i === OAT) {
              return [0.5, 0.18, 0.18].map((w, f) => (
                <Block
                  key={`field-${f}`}
                  position={[x - 0.2 + [0, 0.38, 0.6][f]!, 0.2, z]}
                  size={[w, 0.2, 0.4]}
                  color={[palette.teal, palette.orange, palette.yellow][f]!}
                  highlighted={highlight.has('fields')}
                  reducedMotion={reducedMotion}
                />
              ));
            }
            return (
              <Block
                key={`line-${i}`}
                position={[x, 0.2, z]}
                size={[0.85, 0.2, 0.4]}
                color={i < 2 ? palette.slate : palette.teal}
                opacity={skipped || notRead ? 0.25 : 1}
                highlighted={(skipped && highlight.has('skip')) || (stepId === 'while-read' && highlight.has('lines'))}
                reducedMotion={reducedMotion}
              />
            );
          })
        : null}

      {/* break: a pink wall straight after the scones line */}
      {stepId === 'break-and-continue' ? (
        <Block
          position={[LOOP_X + 0.9 + 2.5 * 0.95, 0.4, 0.55]}
          size={[0.12, 0.8, 0.6]}
          color={palette.pink}
          highlighted={highlight.has('stop')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
