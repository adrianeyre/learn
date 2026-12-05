import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './preparing-for-a-hard-conversation.meta';

/**
 * Difficult Conversations · Preparing for a Hard Conversation — the ladder of inference as a staircase of seven
 * steps, from observable data (teal, bottom) to actions (top). You race to the top, climb back down to the facts,
 * then gather your purpose and your own part before meeting Kwame at a quiet table.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const RUNG_WIDTH = 1.0;
const RUNG_RISE = 0.45;
const RUNG_DEPTH = 1.4;
const HIDDEN_Y = -1;

/** The seven rungs, bottom to top: observable data, selected data, meanings, assumptions, conclusions, beliefs, actions. */
const RUNGS = [
  { id: 'observable-data', color: palette.teal },
  { id: 'selected-data', color: palette.yellow },
  { id: 'meanings', color: palette.yellow },
  { id: 'assumptions', color: palette.orange },
  { id: 'conclusions', color: palette.orange },
  { id: 'beliefs', color: palette.pink },
  { id: 'actions', color: palette.pink },
] as const;

function rungX(i: number): number {
  return -3 + i * RUNG_WIDTH;
}

function rungHeight(i: number): number {
  return RUNG_RISE * (i + 1);
}

/** Where you stand: at the foot, at the top, back on the facts or at the table. */
function you(stepId: string | null): Vec3 {
  const top = RUNGS.length - 1;
  switch (stepId) {
    case 'the-ladder-of-inference':
      return [rungX(top), rungHeight(top) + PERSON[1] / 2, 0];
    case 'climbing-back-down':
    case 'know-your-purpose':
    case 'your-own-part':
      return [rungX(0), rungHeight(0) + PERSON[1] / 2, 0];
    case 'choosing-time-and-place':
      return [-2.2, PERSON[1] / 2, 2.6];
    default:
      return [-4.2, PERSON[1] / 2, 0];
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const purpose = stepId === 'know-your-purpose' || stepId === 'your-own-part' || stepId === 'choosing-time-and-place';
  const part = stepId === 'your-own-part' || stepId === 'choosing-time-and-place';
  const table = stepId === 'choosing-time-and-place';

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The staircase: each rung a block standing on the floor */}
      {RUNGS.map((rung, i) => (
        <Block
          key={rung.id}
          position={[rungX(i), rungHeight(i) / 2, 0]}
          size={[RUNG_WIDTH, rungHeight(i), RUNG_DEPTH]}
          color={rung.color}
          highlighted={highlight.has('rungs') || (i === 0 && highlight.has('facts'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* You */}
      <Block
        position={you(stepId)}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />

      {/* Your purpose (yellow) and your own part (violet), beside the bottom step */}
      <Block
        position={[-4.3, purpose ? 0.35 : HIDDEN_Y, -0.3]}
        size={[0.6, 0.7, 0.6]}
        color={palette.yellow}
        highlighted={purpose && highlight.has('purpose')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-4.3, part ? 0.3 : HIDDEN_Y, 0.6]}
        size={[0.5, 0.6, 0.5]}
        color={palette.violet}
        highlighted={part && highlight.has('your-part')}
        reducedMotion={reducedMotion}
      />

      {/* The quiet table, and Kwame waiting at it */}
      <Block
        position={[-1.2, table ? 0.4 : HIDDEN_Y, 2.6]}
        size={[1.2, 0.8, 1]}
        color={palette.yellow}
        highlighted={table && highlight.has('table')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.1, table ? PERSON[1] / 2 : HIDDEN_Y - 1, 2.6]}
        size={PERSON}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
