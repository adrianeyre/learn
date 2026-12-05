import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './from-team-lead-to-leader-of-leads.meta';

/**
 * Leading Leaders · From Team Lead to Leader of Leads — the Leadership Pipeline as three rising platforms (managing
 * yourself, others and managers), you stepping up to the top one, the three shifts each passage needs (skills, time
 * and values), and your old work handed down to Tomasz.
 */

const PERSON: Vec3 = [0.4, 1.3, 0.4];
const HIDDEN_Y = -1.5;

/** The three passages, left to right: x position and height of each platform. */
const PLATFORMS = [
  { id: 'self', x: -3.5, height: 0.4, color: palette.slate },
  { id: 'others', x: 0, height: 1, color: palette.teal },
  { id: 'managers', x: 3.5, height: 1.6, color: palette.orange },
] as const;

/** The three shifts, beside the top platform. */
const SHIFTS = [
  { id: 'skills', z: -1.2, color: palette.violet, from: 'new-skills' },
  { id: 'time', z: 0, color: palette.yellow, from: 'new-use-of-time' },
  { id: 'values', z: 1.2, color: palette.pink, from: 'new-values' },
] as const;

const STEP_ORDER = ['a-new-passage', 'new-skills', 'new-use-of-time', 'new-values', 'let-go'];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ? STEP_ORDER.indexOf(stepId) : -1;
  const pipeline = step >= 0;
  const leads = step >= 1;
  const handedOver = stepId === 'let-go';

  const platformTop = (i: number) => PLATFORMS[i]!.height;
  const youOn = pipeline ? 2 : 1;
  const you: Vec3 = [PLATFORMS[youOn]!.x, platformTop(youOn) + PERSON[1] / 2, 0];

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The three passages */}
      {PLATFORMS.map((p, i) => (
        <Block
          key={p.id}
          position={[p.x, pipeline || i === 1 ? p.height / 2 : HIDDEN_Y, 0]}
          size={[3, p.height, 3]}
          color={p.color}
          highlighted={highlight.has(p.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* You */}
      <Block
        position={you}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />

      {/* Rosa and Tomasz: beside you at first, then leads on the teal platform */}
      {(['rosa', 'tomasz'] as const).map((id, i) => {
        const position: Vec3 = leads
          ? [-0.7 + i * 1.4, platformTop(1) + PERSON[1] / 2, 0.6]
          : [-0.7 + i * 1.4, platformTop(1) + PERSON[1] / 2, 1.1];
        return (
          <Block
            key={id}
            position={position}
            size={PERSON}
            color={palette.slate}
            highlighted={highlight.has(id)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The three shifts, rising one per Step */}
      {SHIFTS.map((s) => {
        const shown = step >= STEP_ORDER.indexOf(s.from);
        return (
          <Block
            key={s.id}
            position={[6, shown ? 0.5 : HIDDEN_Y, s.z]}
            size={[0.9, 1, 0.9]}
            color={s.color}
            highlighted={shown && highlight.has(s.id)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Your old work: on your platform, then handed down to Tomasz */}
      <Block
        position={
          handedOver ? [0.7, platformTop(1) + 0.2, -0.4] : [3.5, pipeline ? platformTop(2) + 0.2 : HIDDEN_Y, -0.8]
        }
        size={[0.4, 0.4, 0.4]}
        color={palette.slate}
        highlighted={handedOver && highlight.has('old-work')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
