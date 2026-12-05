import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './what-patterns-are-and-aren-t.meta';

/**
 * Design Patterns · What Patterns Are (and Aren't) — a recipe card (the pattern) beside
 * five cakes made from it. Every cake is a different size and colour, but each has the same
 * shape: a plate, two layers and a topping. A book of three families appears behind the card,
 * a bench (the practice repository) lifts the cakes, two people share the card's name, and
 * pink flags mark the café's problems.
 */

const CARD_X = -3;
const BOOK_X = -4.4;
const BENCH_TOP = 0.7;

/** The card's four lines, top to bottom: name, problem, solution, consequences. */
const CARD_LINES: readonly { id: string; color: string; width: number }[] = [
  { id: 'name-line', color: palette.violet, width: 1.3 },
  { id: 'problem-line', color: palette.pink, width: 1.1 },
  { id: 'solution-line', color: palette.teal, width: 1.2 },
  { id: 'consequences-line', color: palette.orange, width: 0.9 },
];

interface Cake {
  x: number;
  z: number;
  width: number;
  layers: readonly [number, number];
  colors: readonly [string, string];
  topping: string;
}

/** Five different cakes, all made from the same recipe. */
const CAKES: readonly Cake[] = [
  { x: -0.6, z: 0.5, width: 1.0, layers: [0.35, 0.3], colors: [palette.orange, palette.yellow], topping: palette.pink },
  { x: 0.9, z: 0.6, width: 0.8, layers: [0.3, 0.25], colors: [palette.violet, palette.pink], topping: palette.yellow },
  { x: 2.3, z: 0.5, width: 1.2, layers: [0.4, 0.35], colors: [palette.teal, palette.yellow], topping: palette.orange },
  { x: 0.2, z: -0.9, width: 0.9, layers: [0.45, 0.3], colors: [palette.pink, palette.orange], topping: palette.teal },
  { x: 1.7, z: -0.9, width: 0.7, layers: [0.3, 0.3], colors: [palette.yellow, palette.violet], topping: palette.pink },
];

/** Pink flags among the cakes: one for each problem in the café's starting code. */
const FLAG_X = [-0.1, 1.6, 3.0, 0.9] as const;

const BOOK_STEPS = new Set([
  'where-patterns-come-from',
  'what-patterns-arent',
  'the-practice-repository',
  'a-shared-vocabulary',
  'tour-the-cafe',
]);
const BENCH_STEPS = new Set(['the-practice-repository', 'a-shared-vocabulary', 'tour-the-cafe']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const book = stepId !== null && BOOK_STEPS.has(stepId);
  const bench = stepId !== null && BENCH_STEPS.has(stepId);
  const people = stepId === 'a-shared-vocabulary';
  const flags = stepId === 'tour-the-cafe';
  const cakeCount = stepId === 'what-a-pattern-is' ? 1 : CAKES.length;
  const base = bench ? BENCH_TOP : 0;
  const cardOn = highlight.has('card');

  return (
    <>
      <Lights />
      <Floor />

      {/* The recipe card on its stand, with a line for each of a pattern's four parts */}
      <Block position={[CARD_X, 0.1, 0]} size={[1.2, 0.2, 0.6]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[CARD_X, 1.55, 0]}
        size={[1.8, 2.5, 0.12]}
        color={palette.yellow}
        highlighted={cardOn}
        reducedMotion={reducedMotion}
      />
      {CARD_LINES.map((line, i) => (
        <Block
          key={line.id}
          position={[CARD_X - (1.4 - line.width) / 2, 2.4 - i * 0.5, 0.08]}
          size={[line.width, i === 0 ? 0.26 : 0.16, 0.04]}
          color={line.color}
          highlighted={cardOn || highlight.has(line.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The Gang of Four book: three bands, one for each family */}
      {book
        ? [palette.orange, palette.teal, palette.violet].map((color, i) => (
            <Block
              key={`book-${color}`}
              position={[BOOK_X, 0.2 + i * 0.4, -1]}
              size={[1.1, 0.4, 1.4]}
              color={color}
              highlighted={highlight.has('book')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* The bench: the café's practice repository, which the cakes sit on */}
      {bench ? (
        <Block
          position={[1.2, BENCH_TOP / 2, -0.2]}
          size={[5.2, BENCH_TOP, 2.6]}
          color={palette.slate}
          highlighted={highlight.has('bench')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The cakes: a plate, two layers and a topping, in different sizes and colours */}
      {CAKES.slice(0, cakeCount).map((cake, i) => {
        const lit = highlight.has('cakes');
        const [lower, upper] = cake.layers;
        const plateY = base + 0.04;
        const lowerY = base + 0.08 + lower / 2;
        const upperY = base + 0.08 + lower + upper / 2;
        const toppingY = base + 0.08 + lower + upper + 0.08;
        const at = (y: number): Vec3 => [cake.x, y, cake.z];
        return [
          <Block
            key={`plate-${i}`}
            position={at(plateY)}
            size={[cake.width + 0.3, 0.08, cake.width + 0.3]}
            color={palette.floor}
            highlighted={lit}
            reducedMotion={reducedMotion}
          />,
          <Block
            key={`lower-${i}`}
            position={at(lowerY)}
            size={[cake.width, lower, cake.width]}
            color={cake.colors[0]}
            highlighted={lit}
            reducedMotion={reducedMotion}
          />,
          <Block
            key={`upper-${i}`}
            position={at(upperY)}
            size={[cake.width * 0.8, upper, cake.width * 0.8]}
            color={cake.colors[1]}
            highlighted={lit}
            reducedMotion={reducedMotion}
          />,
          <Block
            key={`topping-${i}`}
            position={at(toppingY)}
            size={[0.18, 0.16, 0.18]}
            color={cake.topping}
            highlighted={lit}
            reducedMotion={reducedMotion}
          />,
        ];
      })}

      {/* Two people who share the pattern's name */}
      {people
        ? [-1.6, -4.4].map((x, i) => [
            <Block
              key={`body-${i}`}
              position={[x, 0.45, 1.4]}
              size={[0.5, 0.9, 0.4]}
              color={i === 0 ? palette.violet : palette.teal}
              highlighted={highlight.has('people')}
              reducedMotion={reducedMotion}
            />,
            <Block
              key={`head-${i}`}
              position={[x, 1.1, 1.4]}
              size={[0.36, 0.36, 0.36]}
              color={palette.orange}
              highlighted={highlight.has('people')}
              reducedMotion={reducedMotion}
            />,
          ])
        : null}

      {/* Pink flags: the problems in the café's starting code */}
      {flags
        ? FLAG_X.map((x, i) => [
            <Block
              key={`pole-${i}`}
              position={[x, BENCH_TOP + 0.5, i === 3 ? -0.2 : 1]}
              size={[0.05, 1, 0.05]}
              color={palette.slate}
              highlighted={highlight.has('problems')}
              reducedMotion={reducedMotion}
            />,
            <Block
              key={`flag-${i}`}
              position={[x + 0.18, BENCH_TOP + 0.88, i === 3 ? -0.2 : 1]}
              size={[0.34, 0.22, 0.04]}
              color={palette.pink}
              highlighted={highlight.has('problems')}
              reducedMotion={reducedMotion}
            />,
          ])
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
