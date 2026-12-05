import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './psychological-safety.meta';

/**
 * Building High-Performing Teams · Psychological Safety — Edmondson's grid on the floor. Safety runs left to right,
 * standards front to back, giving four tiles: apathy (slate), comfort (yellow), anxiety (pink) and learning (teal).
 * The team (you, Rosa and Mei) starts in the middle, drops into the anxiety zone where Mei fades, then moves into
 * the learning zone as you set the stage and respond well.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const TILE: Vec3 = [3, 0.12, 3];
const GAP = 1.6;

/** The four zones: x is safety (left low, right high), z is standards (front low, back high). */
const ZONES = [
  { id: 'apathy', x: -GAP, z: GAP, color: palette.slate },
  { id: 'comfort', x: GAP, z: GAP, color: palette.yellow },
  { id: 'anxiety', x: -GAP, z: -GAP, color: palette.pink },
  { id: 'learning', x: GAP, z: -GAP, color: palette.teal },
] as const;

/** Where the middle of the team stands for each Step. */
function teamCentre(stepId: string | null): [number, number] {
  switch (stepId) {
    case 'why-people-stay-quiet':
      return [-GAP, -GAP];
    case 'setting-the-stage':
      return [0, -GAP];
    case 'responding-well':
      return [GAP, -GAP];
    default:
      return [0, 0];
  }
}

const OFFSETS = {
  you: [0, 0.7],
  rosa: [-0.7, -0.4],
  mei: [0.7, -0.4],
} as const;

function meiOpacity(stepId: string | null): number {
  if (stepId === 'why-people-stay-quiet') return 0.2;
  if (stepId === 'setting-the-stage') return 0.6;
  return 1;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const [cx, cz] = teamCentre(stepId);
  const y = TILE[1] + PERSON[1] / 2;
  const at = (id: keyof typeof OFFSETS): Vec3 => [cx + OFFSETS[id][0], y, cz + OFFSETS[id][1]];

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The four zones */}
      {ZONES.map((zone) => (
        <Block
          key={zone.id}
          position={[zone.x, TILE[1] / 2, zone.z]}
          size={TILE}
          color={zone.color}
          highlighted={highlight.has('tiles') || highlight.has(zone.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Axes: safety along the front, standards down the left side */}
      <Block
        position={[0, 0.06, 3.6]}
        size={[6.4, 0.12, 0.3]}
        color={palette.orange}
        highlighted={highlight.has('safety-axis')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.6, 0.06, 0]}
        size={[0.3, 0.12, 6.4]}
        color={palette.orange}
        highlighted={highlight.has('standards-axis')}
        reducedMotion={reducedMotion}
      />

      {/* The team */}
      <Block
        position={at('you')}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you') || highlight.has('team')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at('rosa')}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('team')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at('mei')}
        size={PERSON}
        color={palette.slate}
        opacity={meiOpacity(stepId)}
        highlighted={highlight.has('mei') || highlight.has('team')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
