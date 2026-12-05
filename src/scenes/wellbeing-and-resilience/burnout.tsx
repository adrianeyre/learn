import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './burnout.meta';

/**
 * Wellbeing & Resilience · Burnout — Maslach and Leiter's six areas of worklife as six pillars in a ring around Rosa.
 * Three signs of burnout float above her; four pillars (workload, control, reward, fairness) sink and turn pink where
 * the job no longer fits; you step in and they rise again; finally a path leads from Rosa to professional help.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const PILLAR: Vec3 = [0.7, 1.6, 0.7];
const RADIUS = 2.6;
const SUNK = 1.1;
const HIDDEN_Y = -0.8;

/** The six areas, clockwise from the back. Mismatched areas sink in the six-areas Step. */
const AREAS = [
  { id: 'workload', mismatch: true },
  { id: 'control', mismatch: true },
  { id: 'reward', mismatch: true },
  { id: 'community', mismatch: false },
  { id: 'fairness', mismatch: true },
  { id: 'values', mismatch: false },
] as const;

function ringPosition(i: number, y: number): Vec3 {
  const angle = (i / AREAS.length) * Math.PI * 2 + Math.PI;
  return [Math.sin(angle) * RADIUS, y, Math.cos(angle) * RADIUS];
}

/** The three signs above Rosa: exhaustion, cynicism and feeling ineffective. */
const SIGNS = [
  { id: 'exhaustion', x: -0.6, color: palette.orange },
  { id: 'cynicism', x: 0, color: palette.pink },
  { id: 'ineffective', x: 0.6, color: palette.violet },
] as const;

const ROSA: Vec3 = [0, PERSON[1] / 2, 0];
const YOU_SHOWN: Vec3 = [-1.4, PERSON[1] / 2, 3.6];
const YOU_HIDDEN: Vec3 = [-1.4, -1, 3.6];
/** Professional help sits outside the ring, reached between the community and fairness pillars. */
const HELP_SHOWN: Vec3 = [3.3, 0.5, 4.4];
const HELP_HIDDEN: Vec3 = [3.3, -1, 4.4];
const PATH: Vec3[] = [
  [0.5, 0.06, 0.9],
  [1.1, 0.06, 1.9],
  [1.7, 0.06, 2.9],
  [2.4, 0.06, 3.7],
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const signs = stepId === 'three-signs' || stepId === 'six-areas';
  const sunk = stepId === 'six-areas';
  const you = stepId === 'what-you-can-change' || stepId === 'getting-help';
  const help = stepId === 'getting-help';

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* Rosa */}
      <Block position={ROSA} size={PERSON} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The six areas of worklife */}
      {AREAS.map((area, i) => {
        const low = sunk && area.mismatch;
        return (
          <Block
            key={area.id}
            position={ringPosition(i, PILLAR[1] / 2 - (low ? SUNK : 0))}
            size={PILLAR}
            color={low ? palette.pink : palette.teal}
            highlighted={
              highlight.has('pillars') ||
              (area.mismatch && highlight.has('mismatch') && (sunk || stepId === 'what-you-can-change'))
            }
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Three signs of burnout above Rosa */}
      {SIGNS.map((sign) => (
        <Block
          key={sign.id}
          position={[sign.x, signs ? 2.0 : HIDDEN_Y, 0]}
          size={[0.4, 0.4, 0.4]}
          color={sign.color}
          highlighted={signs && highlight.has('signs')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* You */}
      <Block
        position={you ? YOU_SHOWN : YOU_HIDDEN}
        size={PERSON}
        color={palette.violet}
        highlighted={you && highlight.has('you')}
        reducedMotion={reducedMotion}
      />

      {/* A path from Rosa to professional help */}
      {PATH.map((p) => (
        <Block
          key={`path-${p[0]}`}
          position={[p[0], help ? p[1] : HIDDEN_Y, p[2]]}
          size={[0.5, 0.12, 0.5]}
          color={palette.yellow}
          highlighted={help && highlight.has('help')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={help ? HELP_SHOWN : HELP_HIDDEN}
        size={[1, 1, 1]}
        color={palette.yellow}
        highlighted={help && highlight.has('help')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
