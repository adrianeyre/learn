import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './choosing-a-pattern-and-avoiding-pattern-overload.meta';

/**
 * Design Patterns · Choosing a Pattern & Avoiding Pattern Overload — a small coffee machine
 * with a shelf of seven patterns behind it. A problem appears and the one pattern that fits
 * comes off the shelf. Then the machine is buried in scaffolding it doesn't need, which comes
 * down again and is stacked out of the way. When a third cup turns up, one pattern clips on.
 * Finally two people talk across the machine, using the patterns' names.
 */

type Scaffold = 'none' | 'up' | 'down';
type Match = 'shelf' | 'beside-problem' | 'attached';

interface Look {
  problem: boolean;
  match: Match;
  scaffold: Scaffold;
  cups: number;
  people: boolean;
}

const LOOKS: Readonly<Record<string, Look>> = {
  'start-from-the-problem': { problem: true, match: 'shelf', scaffold: 'none', cups: 1, people: false },
  'a-map-from-problem-to-pattern': {
    problem: true,
    match: 'beside-problem',
    scaffold: 'none',
    cups: 1,
    people: false,
  },
  'signs-of-pattern-overload': { problem: false, match: 'shelf', scaffold: 'up', cups: 1, people: false },
  'yagni-kiss-and-the-rule-of-three': { problem: false, match: 'shelf', scaffold: 'down', cups: 1, people: false },
  'refactor-towards-and-away': { problem: false, match: 'attached', scaffold: 'none', cups: 3, people: false },
  'patterns-as-vocabulary': { problem: false, match: 'attached', scaffold: 'none', cups: 3, people: true },
};
const RESTING: Look = { problem: false, match: 'shelf', scaffold: 'none', cups: 1, people: false };

const SHELF_Z = -2.2;
const SHELF_COLOURS = [
  palette.teal,
  palette.orange,
  palette.yellow,
  palette.pink,
  palette.violet,
  palette.teal,
  palette.orange,
] as const;

/** Where the first pattern on the shelf (the one that fits) sits at each point. */
const MATCH_AT: Readonly<Record<Match, Vec3>> = {
  shelf: [-2.4, 0.55, SHELF_Z],
  'beside-problem': [1.5, 0.25, -0.1],
  attached: [0.85, 0.9, 0],
};

const CUP_XS = [0, -0.6, 0.6] as const;

/** The scaffolding around the machine: posts and planks of purple, see-through layers and a Singleton on top. */
const POSTS: readonly Vec3[] = [
  [-1.15, 1.4, -0.85],
  [1.15, 1.4, -0.85],
  [-1.15, 1.4, 0.85],
  [1.15, 1.4, 0.85],
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const look = (stepId !== null ? LOOKS[stepId] : undefined) ?? RESTING;
  const scaffolding = highlight.has('scaffolding');
  const shelfLit = highlight.has('pattern-shelf');

  return (
    <>
      <Lights />
      <Floor />

      {/* The coffee machine: a body, a spout and a little screen */}
      <Block
        position={[0, 0.7, 0]}
        size={[1.2, 1.4, 0.9]}
        color={palette.slate}
        highlighted={highlight.has('machine')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, 0.75, 0.55]}
        size={[0.25, 0.2, 0.25]}
        color={palette.slate}
        highlighted={highlight.has('machine')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, 1.15, 0.47]}
        size={[0.6, 0.25, 0.05]}
        color={palette.teal}
        highlighted={highlight.has('machine')}
        reducedMotion={reducedMotion}
      />

      {/* The cups: one at first, three once the third similar case turns up */}
      {CUP_XS.slice(0, look.cups).map((x) => (
        <Block
          key={`cup-${x}`}
          position={[x, 0.18, 0.75]}
          size={[0.3, 0.36, 0.3]}
          color={palette.orange}
          highlighted={highlight.has('cups')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The shelf of seven patterns; the first is the one that fits the problem */}
      <Block
        position={[0, 0.15, SHELF_Z]}
        size={[5.6, 0.3, 0.7]}
        color={palette.slate}
        highlighted={shelfLit}
        reducedMotion={reducedMotion}
      />
      {SHELF_COLOURS.map((colour, i) =>
        i === 0 ? (
          <Block
            key="pattern-0"
            position={MATCH_AT[look.match]}
            size={[0.5, 0.5, 0.5]}
            color={colour}
            highlighted={highlight.has('match') || highlight.has('attached') || shelfLit}
            reducedMotion={reducedMotion}
          />
        ) : (
          <Block
            key={`pattern-${i}`}
            position={[-2.4 + i * 0.8, 0.55, SHELF_Z]}
            size={[0.5, 0.5, 0.5]}
            color={colour}
            highlighted={shelfLit}
            reducedMotion={reducedMotion}
          />
        ),
      )}

      {/* A real problem in the code */}
      {look.problem ? (
        <Block
          position={[1.5, 0.23, 0.6]}
          size={[0.45, 0.45, 0.45]}
          color={palette.pink}
          highlighted={highlight.has('problem')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Pattern overload: scaffolding all round the machine */}
      {look.scaffold === 'up' ? (
        <>
          {POSTS.map((post, i) => (
            <Block
              key={`post-${i}`}
              position={post}
              size={[0.12, 2.8, 0.12]}
              color={palette.violet}
              highlighted={scaffolding}
              reducedMotion={reducedMotion}
            />
          ))}
          <Block
            position={[0, 0.85, 0]}
            size={[2, 1.7, 1.5]}
            color={palette.violet}
            opacity={0.3}
            highlighted={scaffolding}
            reducedMotion={reducedMotion}
          />
          {[1.95, 2.45].map((y) => (
            <Block
              key={`layer-${y}`}
              position={[0, y, 0]}
              size={[2.4, 0.4, 1.8]}
              color={palette.violet}
              opacity={0.45}
              highlighted={scaffolding}
              reducedMotion={reducedMotion}
            />
          ))}
          <Block
            position={[0, 2.95, 0]}
            size={[0.5, 0.5, 0.5]}
            color={palette.pink}
            highlighted={scaffolding}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* The scaffolding taken down and stacked out of the way */}
      {look.scaffold === 'down'
        ? [0, 1, 2, 3].map((i) => (
            <Block
              key={`pile-${i}`}
              position={[-3.4, 0.08 + i * 0.17, 0.4]}
              size={[1.6, 0.14, 0.6]}
              color={palette.violet}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* Two people talking about the design, with a speech tile between them */}
      {look.people ? (
        <>
          {[-2.6, 2.6].map((x) => (
            <Block
              key={`person-${x}`}
              position={[x, 0.8, 0.4]}
              size={[0.5, 1.6, 0.5]}
              color={palette.slate}
              highlighted={highlight.has('people')}
              reducedMotion={reducedMotion}
            />
          ))}
          <Block
            position={[0, 2.1, 0.4]}
            size={[1.2, 0.5, 0.1]}
            color={palette.yellow}
            highlighted={highlight.has('people')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
