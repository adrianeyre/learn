import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './what-good-performance-looks-like.meta';

/**
 * Managing Performance · What Good Performance Looks Like — AMO as a table: three legs, ability (teal), motivation
 * (yellow) and opportunity (pink), hold up a top split into results (violet) and behaviour (orange). An obstacle leans
 * on the opportunity leg, then clears, and a marker for "what good looks like" rises above the table beside Kwame.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const LEG: Vec3 = [0.5, 1.6, 0.5];
const TOP_H = 0.2;
const TOP_Y = LEG[1] + TOP_H / 2;
const HIDDEN_Y = -1;

/** The three legs, left to right. */
const LEGS = [
  { id: 'ability', x: -1.6, color: palette.teal },
  { id: 'motivation', x: 0, color: palette.yellow },
  { id: 'opportunity', x: 1.6, color: palette.pink },
] as const;

const KWAME: Vec3 = [-2.6, PERSON[1] / 2, 1.8];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const obstacle = stepId === 'opportunity';
  const good = stepId === 'describing-good';

  return (
    <>
      <Lights />
      <Floor size={12} />

      {/* The three legs of AMO */}
      {LEGS.map((leg) => (
        <Block
          key={leg.id}
          position={[leg.x, LEG[1] / 2, 0]}
          size={LEG}
          color={leg.color}
          highlighted={highlight.has('legs') || highlight.has(leg.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The table top: performance, in two halves, results and behaviour */}
      <Block
        position={[-1.05, TOP_Y, 0]}
        size={[2.1, TOP_H, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('top')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.05, TOP_Y, 0]}
        size={[2.1, TOP_H, 1.4]}
        color={palette.orange}
        highlighted={highlight.has('top')}
        reducedMotion={reducedMotion}
      />

      {/* An obstacle leaning on the opportunity leg: interruptions */}
      <Block
        position={[2.25, obstacle ? 0.35 : HIDDEN_Y, 0.55]}
        size={[0.7, 0.7, 0.7]}
        color={palette.slate}
        highlighted={obstacle && highlight.has('obstacle')}
        reducedMotion={reducedMotion}
      />

      {/* What good looks like, agreed and written down */}
      <Block
        position={[0, good ? TOP_Y + 1.1 : HIDDEN_Y, 0]}
        size={[0.9, 0.9, 0.2]}
        color={palette.orange}
        highlighted={good && highlight.has('good')}
        reducedMotion={reducedMotion}
      />

      {/* Kwame */}
      <Block
        position={KWAME}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('kwame')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
