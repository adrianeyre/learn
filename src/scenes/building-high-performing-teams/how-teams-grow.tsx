import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './how-teams-grow.meta';

/**
 * Building High-Performing Teams · How Teams Grow — Tuckman's stages as stepping stones rising left to right:
 * forming (yellow), storming (pink), norming (teal) and performing (orange), with a low adjourning stone (slate) at
 * the far end. You, Rosa and Kwame move along them. In storming Rosa and Kwame stand apart round the order screen;
 * in performing you step back; at the end a dashed path shows the team slipping back to storming.
 */

const PERSON: Vec3 = [0.4, 1.4, 0.4];
const STONE_SIZE = 1.8;

const STONES = [
  { id: 'forming', x: -4, height: 0.2, color: palette.yellow },
  { id: 'storming', x: -2, height: 0.45, color: palette.pink },
  { id: 'norming', x: 0, height: 0.7, color: palette.teal },
  { id: 'performing', x: 2, height: 0.95, color: palette.orange },
] as const;

const ADJOURNING = { x: 4.2, height: 0.12 };

type StoneId = (typeof STONES)[number]['id'];

/** Which stone the team stands on in each Step. */
function stoneFor(stepId: string | null): StoneId {
  switch (stepId) {
    case 'storming':
    case 'moving-back-and-adjourning':
      return 'storming';
    case 'norming':
      return 'norming';
    case 'performing':
      return 'performing';
    default:
      return 'forming';
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const stone = STONES.find((s) => s.id === stoneFor(stepId)) ?? STONES[0];
  const top = stone.height + PERSON[1] / 2;
  const storm = stoneFor(stepId) === 'storming';
  const performing = stepId === 'performing';
  const last = stepId === 'moving-back-and-adjourning';

  // Rosa and Kwame stand apart while storming, side by side otherwise. You step back while the team performs.
  const spread = storm ? 0.75 : 0.3;
  const rosa: Vec3 = [stone.x - spread, top, 0.2];
  const kwame: Vec3 = [stone.x + spread, top, 0.2];
  const you: Vec3 = performing ? [stone.x + 0.6, PERSON[1] / 2, 1.6] : [stone.x, top, -0.55];

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The stepping stones */}
      {STONES.map((s) => (
        <Block
          key={s.id}
          position={[s.x, s.height / 2, 0]}
          size={[STONE_SIZE, s.height, STONE_SIZE]}
          color={s.color}
          highlighted={highlight.has(s.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Adjourning: a low stone that rises at the end */}
      <Block
        position={[ADJOURNING.x, last ? ADJOURNING.height / 2 : -0.4, 0]}
        size={[STONE_SIZE, ADJOURNING.height, STONE_SIZE]}
        color={palette.slate}
        highlighted={last && highlight.has('adjourning')}
        reducedMotion={reducedMotion}
      />

      {/* The path back: from performing to storming, in dashes */}
      {[-1.2, -0.4, 0.4, 1.2].map((x) => (
        <Block
          key={`loop-${x}`}
          position={[x, last ? 0.05 : -0.4, 1.5]}
          size={[0.5, 0.08, 0.2]}
          color={palette.orange}
          highlighted={last && highlight.has('loop')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The new order screen that started the storm */}
      <Block
        position={[stone.x, storm ? stone.height + 0.35 : -0.6, 0.65]}
        size={[0.5, 0.7, 0.1]}
        color={palette.slate}
        highlighted={storm && highlight.has('screen')}
        reducedMotion={reducedMotion}
      />

      {/* The team */}
      <Block
        position={rosa}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('team')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={kwame}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('team')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={you}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
