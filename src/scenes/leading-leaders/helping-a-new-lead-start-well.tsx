import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './helping-a-new-lead-start-well.meta';

/**
 * Leading Leaders · Helping a New Lead Start Well — Watkins' first 90 days as a path with three sections (learn,
 * early wins, building on them), value rising past the break-even point, what Rosa learns from, her first early win,
 * the five expectations you agree, and the traps beside the path.
 */

const PERSON: Vec3 = [0.4, 1.3, 0.4];
const HIDDEN_Y = -1.5;

/** The path's three sections, left to right. */
const SECTIONS = [
  { id: 'learn', x: -3.5, color: palette.teal },
  { id: 'wins', x: 0, color: palette.yellow },
  { id: 'build', x: 3.5, color: palette.orange },
] as const;

/** Value columns along the path, rising past break-even (height 1). */
const VALUE = [0.3, 0.5, 0.7, 0.9, 1.1, 1.3, 1.5];
const BREAK_EVEN = 1;

/** What Rosa learns from, on the learn section. */
const SOURCES: [number, number][] = [
  [-4.6, 0.6],
  [-3.9, 0.6],
  [-3.2, 0.6],
  [-2.5, 0.6],
];

/** Traps beside the path. */
const TRAPS = [-4, -1.4, 1.4, 4];

const STEP_ORDER = ['why-the-start-matters', 'plan-to-learn', 'early-wins', 'agree-expectations', 'spot-the-traps'];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ? STEP_ORDER.indexOf(stepId) : -1;
  const path = step >= 0;
  const value = stepId === 'why-the-start-matters';
  const sources = step >= 1;
  const pastries = step >= 2;
  const note = step >= 3;
  const traps = step >= 4;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The path */}
      {SECTIONS.map((s) => (
        <Block
          key={s.id}
          position={[s.x, path ? 0.05 : HIDDEN_Y, 0]}
          size={[3.4, 0.1, 1.2]}
          color={s.color}
          highlighted={path && highlight.has(s.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Value rising past break-even */}
      {VALUE.map((height, i) => (
        <Block
          key={`value-${i}`}
          position={[-4.5 + i * 1.5, value ? height / 2 : HIDDEN_Y, -1.4]}
          size={[0.5, height, 0.5]}
          color={height >= BREAK_EVEN ? palette.teal : palette.slate}
          highlighted={value && highlight.has('value')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[0, value ? BREAK_EVEN : HIDDEN_Y, -1.4]}
        size={[10.5, 0.04, 0.04]}
        color={palette.violet}
        reducedMotion={reducedMotion}
      />

      {/* Rosa and you at the start */}
      <Block
        position={[-5.8, PERSON[1] / 2, 0]}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('rosa')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-6.5, PERSON[1] / 2, 0.8]}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />

      {/* What Rosa learns from */}
      {SOURCES.map(([x, z], i) => (
        <Block
          key={`source-${i}`}
          position={[x, sources ? 0.3 : HIDDEN_Y, z]}
          size={[0.4, 0.4, 0.4]}
          color={palette.slate}
          highlighted={sources && highlight.has('sources')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The first early win: the earlier pastry delivery */}
      <Block
        position={[0, pastries ? 0.4 : HIDDEN_Y, 0]}
        size={[0.6, 0.6, 0.6]}
        color={palette.yellow}
        highlighted={pastries && highlight.has('pastries')}
        reducedMotion={reducedMotion}
      />

      {/* Expectations agreed at the start: five topics on a note */}
      <Block
        position={[-5, note ? 0.04 : HIDDEN_Y, 2.2]}
        size={[2.4, 0.08, 1]}
        color={palette.violet}
        highlighted={note && highlight.has('note')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <Block
          key={`topic-${i}`}
          position={[-5.9 + i * 0.45, note ? 0.2 : HIDDEN_Y, 2.2]}
          size={[0.25, 0.25, 0.25]}
          color={palette.orange}
          highlighted={note && highlight.has('note')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Traps beside the path */}
      {TRAPS.map((x, i) => (
        <Block
          key={`trap-${i}`}
          position={[x, traps ? 0.35 : HIDDEN_Y, i % 2 === 0 ? 1.4 : -2.6]}
          size={[0.7, 0.7, 0.7]}
          color={palette.pink}
          highlighted={traps && highlight.has('traps')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
