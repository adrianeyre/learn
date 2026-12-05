import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './delivering-bad-news.meta';

/**
 * Difficult Conversations · Delivering Bad News — SPIKES as six stepping stones: setting, perception, invitation,
 * knowledge, emotions, and strategy and summary. You and Tomasz walk along them together as the Lesson goes. Martin
 * stands to one side at the start; Tomasz's disappointment rises at the emotions stone, and the agreed next steps
 * appear at the last one.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const STONE: Vec3 = [1.1, 0.16, 1.5];
const HIDDEN_Y = -0.8;

/** The six stones, left to right. */
const STONES = [
  { id: 'setting', color: palette.teal },
  { id: 'perception', color: palette.teal },
  { id: 'invitation', color: palette.yellow },
  { id: 'knowledge', color: palette.orange },
  { id: 'emotions', color: palette.pink },
  { id: 'strategy', color: palette.violet },
] as const;

function stoneX(i: number): number {
  return -3.75 + i * 1.5;
}

/** Which stone you and Tomasz stand on for each Step, or -1 before the path. */
const STONE_FOR_STEP: Record<string, number> = {
  'set-up-and-find-out-what-they-know': 1,
  'a-warning-shot': 2,
  'say-it-plainly': 3,
  'feelings-before-plans': 4,
  'agree-what-happens-next': 5,
};

function walkerX(stepId: string | null): number {
  const i = stepId ? STONE_FOR_STEP[stepId] : undefined;
  return i === undefined ? -5.3 : stoneX(i);
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const x = walkerX(stepId);
  const onPath = x !== -5.3;
  const standY = (onPath ? STONE[1] : 0) + PERSON[1] / 2;
  const martinShown = stepId === null || stepId === 'spikes-adapted-for-work';
  const feeling = stepId === 'feelings-before-plans' || stepId === 'agree-what-happens-next';
  const plan = stepId === 'agree-what-happens-next';

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The six stepping stones */}
      {STONES.map((stone, i) => (
        <Block
          key={stone.id}
          position={[stoneX(i), STONE[1] / 2, 0]}
          size={STONE}
          color={stone.color}
          highlighted={highlight.has('stones') || highlight.has(stone.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* You and Tomasz, walking side by side */}
      <Block
        position={[x, standY, -0.35]}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />
      <Block position={[x, standY, 0.4]} size={PERSON} color={palette.slate} reducedMotion={reducedMotion} />

      {/* Martin, off to one side at the start */}
      <Block
        position={[-5, martinShown ? PERSON[1] / 2 : HIDDEN_Y - 1, -2.6]}
        size={PERSON}
        color={palette.slate}
        highlighted={martinShown && highlight.has('martin')}
        reducedMotion={reducedMotion}
      />

      {/* Tomasz's disappointment, given room at the emotions stone */}
      <Block
        position={[stoneX(4), feeling ? 0.3 : HIDDEN_Y, 1.4]}
        size={[0.5, 0.5, 0.5]}
        color={palette.pink}
        highlighted={feeling && highlight.has('feeling')}
        reducedMotion={reducedMotion}
      />

      {/* The next steps you agree together */}
      <Block
        position={[stoneX(5), plan ? 0.3 : HIDDEN_Y, 1.4]}
        size={[0.6, 0.5, 0.6]}
        color={palette.yellow}
        highlighted={plan && highlight.has('plan')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
