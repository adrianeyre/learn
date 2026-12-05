import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './aggregates-and-invariants.meta';

/**
 * Domain-Driven Design · Aggregates & Invariants — an Order as a tray. A latte is slipped on from the
 * side and the total sign turns red. A board of rules rises, then glass walls and a guard (the root)
 * arrive and the sign turns green. Once placed, a lid comes down and the guard holds back a croissant.
 * Finally a separate loyalty card sits apart, linked only by a small C42 tag.
 */

const CUP = '#f4efe6';
const COFFEE = '#8a5a3c';
const PASTRY = palette.yellow;

const SNEAKY_OFF: Vec3 = [4.4, 0.45, 0.2];
const SNEAKY_ON: Vec3 = [0.9, 0.45, 0.2];
const SNEAKY_GONE: Vec3 = [6.5, 0.45, 0.2];

const GUARDED = new Set(['aggregates-and-their-root', 'the-guard-at-work', 'designing-aggregates']);
const SIGN_RED = new Set(['a-total-that-lies', 'invariants']);
const RULES_UP = new Set(['invariants', 'aggregates-and-their-root', 'the-guard-at-work', 'designing-aggregates']);
const PLACED = new Set(['the-guard-at-work', 'designing-aggregates']);

function Cup({ at, highlighted = false, reducedMotion }: { at: Vec3; highlighted?: boolean; reducedMotion: boolean }) {
  return (
    <>
      <Block
        position={at}
        size={[0.42, 0.5, 0.42]}
        color={CUP}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[at[0], at[1] + 0.26, at[2]]}
        size={[0.36, 0.04, 0.36]}
        color={COFFEE}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const guarded = stepId !== null && GUARDED.has(stepId);
  const red = stepId !== null && SIGN_RED.has(stepId);
  const rulesUp = stepId !== null && RULES_UP.has(stepId);
  const placed = stepId !== null && PLACED.has(stepId);
  const sneaky: Vec3 = stepId === null ? SNEAKY_OFF : guarded ? SNEAKY_GONE : SNEAKY_ON;
  const cardShown = stepId === 'designing-aggregates';

  return (
    <>
      <Lights />
      <Floor />

      {/* The Order: a purple tray */}
      <Block
        position={[0, 0.1, 0]}
        size={[3.4, 0.2, 2.4]}
        color={palette.violet}
        highlighted={highlight.has('tray')}
        reducedMotion={reducedMotion}
      />

      {/* What's on it: a latte and a croissant (the lines) */}
      <Cup at={[-0.8, 0.45, -0.3]} reducedMotion={reducedMotion} />
      <Block
        position={[0.1, 0.32, -0.4]}
        size={[0.8, 0.24, 0.4]}
        color={PASTRY}
        highlighted={highlight.has('lines')}
        reducedMotion={reducedMotion}
      />

      {/* The latte slipped on behind the Order's back */}
      <Cup at={sneaky} highlighted={highlight.has('sneaky-latte')} reducedMotion={reducedMotion} />

      {/* The total sign: green when it matches the tray, red when it doesn't */}
      <Block position={[-3, 0.7, 0]} size={[0.14, 1.4, 0.14]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[-3, 1.6, 0]}
        size={[0.9, 0.6, 0.12]}
        color={red ? palette.pink : palette.teal}
        highlighted={highlight.has('sign')}
        reducedMotion={reducedMotion}
      />

      {/* The five rules: a board behind the tray with five yellow tablets */}
      <Block
        position={[0, rulesUp ? 1.3 : -1.4, -2]}
        size={[3, 1.8, 0.12]}
        color={palette.slate}
        highlighted={highlight.has('rules')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <Block
          key={`rule-${i}`}
          position={[-1.1 + i * 0.55, rulesUp ? 1.3 : -1.4, -1.92]}
          size={[0.4, 1.2, 0.04]}
          color={palette.yellow}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The boundary: low glass walls, with one gap at the front where the guard stands */}
      {guarded && (
        <>
          <Block
            position={[0, 0.5, -1.15]}
            size={[3.4, 0.6, 0.1]}
            color="#dff4ff"
            opacity={0.35}
            highlighted={highlight.has('walls')}
            reducedMotion={reducedMotion}
          />
          {[-1.65, 1.65].map((x) => (
            <Block
              key={`side-${x}`}
              position={[x, 0.5, 0]}
              size={[0.1, 0.6, 2.4]}
              color="#dff4ff"
              opacity={0.35}
              highlighted={highlight.has('walls')}
              reducedMotion={reducedMotion}
            />
          ))}
          {[-1.1, 1.1].map((x) => (
            <Block
              key={`front-${x}`}
              position={[x, 0.5, 1.15]}
              size={[1.2, 0.6, 0.1]}
              color="#dff4ff"
              opacity={0.35}
              highlighted={highlight.has('walls')}
              reducedMotion={reducedMotion}
            />
          ))}

          {/* The guard: the aggregate root, standing in the gap */}
          <Block
            position={[0, 0.65, 1.5]}
            size={[0.5, 1.1, 0.4]}
            color={palette.orange}
            highlighted={highlight.has('guard')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0, 1.4, 1.5]}
            size={[0.36, 0.36, 0.36]}
            color={palette.orange}
            highlighted={highlight.has('guard')}
            reducedMotion={reducedMotion}
          />
        </>
      )}

      {/* Once placed: a glass lid over the tray, and a croissant held back at the gap */}
      <Block
        position={[0, placed ? 0.85 : 4.5, 0]}
        size={[3.5, 0.08, 2.5]}
        color="#dff4ff"
        opacity={0.3}
        highlighted={highlight.has('lid')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={placed ? [0, 0.12, 2.4] : [0, 0.12, 5.5]}
        size={[0.8, 0.24, 0.4]}
        color={PASTRY}
        highlighted={highlight.has('waiting')}
        reducedMotion={reducedMotion}
      />

      {/* Another aggregate: Customer C42's loyalty card, kept apart, linked only by the number on a tag */}
      {cardShown && (
        <>
          <Block
            position={[1.2, 0.3, 0.6]}
            size={[0.5, 0.2, 0.3]}
            color={palette.pink}
            highlighted={highlight.has('tag')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[4.4, 0.1, 0.6]}
            size={[1.6, 0.2, 1]}
            color={palette.pink}
            highlighted={highlight.has('card')}
            reducedMotion={reducedMotion}
          />
          {[2.2, 2.7, 3.2].map((x) => (
            <Block
              key={`link-${x}`}
              position={[x, 0.05, 0.6]}
              size={[0.22, 0.04, 0.06]}
              color={palette.slate}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      )}
    </>
  );
}

export default defineScene({ ...meta, Model });
