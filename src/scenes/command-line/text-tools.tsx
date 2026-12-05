import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './text-tools.meta';

/**
 * The Command Line · Text Tools — seven tool stations stand in a row. In front
 * of them, the café's order lines are counted (wc), sorted into a staircase
 * (sort), split into fields with one column lit (cut), squashed into towers
 * (sort | uniq -c), a stray pink latte is spotted (tr) and fixed (sed), the
 * orders' values stack into one total (awk), and a pipe joins every tool.
 */

const TOOLS = ['wc', 'sort', 'cut', 'uniq', 'tr', 'sed', 'awk'] as const;
const stationX = (i: number) => -4.5 + i * 1.5;

/** Tower heights in blocks after sort | uniq -c | sort -nr; the first is Latte. */
const TOWERS = [6, 5, 5, 4, 3, 2];
const BLOCK = 0.22;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const pile = step === '' || step === 'count-with-wc';
  const towers = step === 'uniq-needs-sort' || step === 'tr-change-characters' || step === 'sed-substitute';
  const fixed = step === 'sed-substitute';

  return (
    <>
      <Lights />
      <Floor />
      {/* The tool stations */}
      {TOOLS.map((tool, i) => (
        <Block
          key={tool}
          position={[stationX(i), 0.5, -2.2]}
          size={[1, 1, 0.8]}
          color={palette.slate}
          highlighted={highlight.has(tool)}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* A pipe joining every tool (Pick the right tool) */}
      {step === 'choose-a-tool' ? (
        <Block
          position={[0, 0.15, -1.4]}
          size={[10, 0.2, 0.3]}
          color={palette.yellow}
          highlighted
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* A pile of order lines, and wc's count beside it */}
      {pile
        ? Array.from({ length: 8 }, (_, i) => (
            <Block
              key={`line-${i}`}
              position={[-3, 0.1 + i * BLOCK, 0.8]}
              size={[1.6, 0.18, 0.6]}
              color={palette.violet}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
      {step === 'count-with-wc' ? (
        <Block
          position={[-1.8, (8 * BLOCK) / 2, 0.8]}
          size={[0.4, 8 * BLOCK, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('count')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* sort: a staircase, smallest on the left */}
      {step === 'sort-lines'
        ? Array.from({ length: 7 }, (_, i) => {
            const h = 0.3 + i * 0.2;
            return (
              <Block
                key={`stair-${i}`}
                position={[-3 + i, h / 2, 0.8]}
                size={[0.7, h, 0.6]}
                color={palette.violet}
                highlighted={highlight.has('lines')}
                reducedMotion={reducedMotion}
              />
            );
          })
        : null}
      {/* cut: every line split into seven fields, the third one lit */}
      {step === 'cut-columns'
        ? Array.from({ length: 6 }, (_, r) =>
            Array.from({ length: 7 }, (_, f) => (
              <Block
                key={`field-${r}-${f}`}
                position={[-1.2 + f * 0.42, 0.1 + r * BLOCK, 0.8]}
                size={[0.36, 0.18, 0.5]}
                color={f === 2 ? palette.orange : palette.violet}
                highlighted={f === 2 && highlight.has('column')}
                reducedMotion={reducedMotion}
              />
            )),
          )
        : null}
      {/* uniq -c: matching items squashed into towers, tallest first */}
      {towers
        ? TOWERS.map((n, t) => {
            const height = (n + (fixed && t === 0 ? 1 : 0)) * BLOCK;
            return (
              <Block
                key={`tower-${t}`}
                position={[-3 + t * 0.9, height / 2, 0.8]}
                size={[0.6, height, 0.6]}
                color={palette.violet}
                highlighted={highlight.has('groups') || (fixed && t === 0)}
                reducedMotion={reducedMotion}
              />
            );
          })
        : null}
      {/* The stray latte, counted on its own until sed fixes it */}
      {step === 'tr-change-characters' ? (
        <Block
          position={[2, BLOCK / 2, 0.8]}
          size={[0.6, BLOCK, 0.6]}
          color={palette.pink}
          highlighted={highlight.has('stray')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {/* awk: every order's value stacked into one total */}
      {step === 'awk-columns-and-sums'
        ? Array.from({ length: 9 }, (_, i) => (
            <Block
              key={`value-${i}`}
              position={[3.5, 0.1 + i * BLOCK, 0.8]}
              size={[0.7, 0.18, 0.7]}
              color={palette.teal}
              highlighted={highlight.has('total')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
