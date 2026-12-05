import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './mentor-coach-or-sponsor.meta';

/**
 * Mentoring & Growing People · Mentor, Coach or Sponsor? — a track with four stops, from telling (orange) through
 * suggesting (yellow) and asking (teal) to opening doors (pink). You walk along it as the Lesson goes: from telling
 * to asking, then on to opening doors, where a bridge links Mei to Rosa. At the end a see-through copy of you stays
 * at telling, the right help in the morning rush, while you stand at asking for the quiet hour after.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const STOP: Vec3 = [1.6, 0.16, 1.2];
const TRACK: Vec3 = [8.6, 0.06, 0.5];

/** The four stops, left to right: telling, suggesting, asking and opening doors. */
const STOPS = [
  { id: 'telling', x: -3, color: palette.orange },
  { id: 'suggesting', x: -1, color: palette.yellow },
  { id: 'asking', x: 1, color: palette.teal },
  { id: 'opening-doors', x: 3, color: palette.pink },
] as const;

type StopId = (typeof STOPS)[number]['id'];

function stopX(id: StopId): number {
  return STOPS.find((s) => s.id === id)?.x ?? 0;
}

/** Where you stand on the track: on a stop, or in the middle before the Lesson starts. */
function standing(stepId: string | null): Vec3 {
  const y = STOP[1] + PERSON[1] / 2;
  switch (stepId) {
    case 'telling-to-asking':
    case 'choosing-for-the-moment':
      return [stopX('asking'), y, 0];
    case 'opening-doors':
      return [stopX('opening-doors'), y, 0];
    default:
      return [0, y, 0];
  }
}

const MEI: Vec3 = [0, 0.75, 2.6];
const ROSA_SHOWN: Vec3 = [4.6, 0.75, 1.2];
const ROSA_HIDDEN: Vec3 = [4.6, -1, 1.2];
const HIDDEN_Y = -0.5;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const doors = stepId === 'opening-doors';
  const ghost = stepId === 'choosing-for-the-moment';
  const spectrum = new Set<StopId>(['telling', 'suggesting', 'asking']);

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The track the stops sit on */}
      <Block position={[0, TRACK[1] / 2, 0]} size={TRACK} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The four stops */}
      {STOPS.map((stop) => (
        <Block
          key={stop.id}
          position={[stop.x, STOP[1] / 2, 0]}
          size={STOP}
          color={stop.color}
          highlighted={
            highlight.has('stops') ||
            (highlight.has('telling-to-asking') && spectrum.has(stop.id)) ||
            (highlight.has('door') && stop.id === 'opening-doors')
          }
          reducedMotion={reducedMotion}
        />
      ))}

      {/* You, moving along the track */}
      <Block
        position={standing(stepId)}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />

      {/* Where you'd stand in the morning rush */}
      {ghost ? (
        <Block
          position={[stopX('telling'), STOP[1] + PERSON[1] / 2, 0]}
          size={PERSON}
          color={palette.violet}
          opacity={0.35}
          highlighted={highlight.has('ghost')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Mei, in front of the track */}
      <Block position={MEI} size={PERSON} color={palette.slate} reducedMotion={reducedMotion} />

      {/* Rosa, who appears when you open a door for Mei */}
      <Block
        position={doors ? ROSA_SHOWN : ROSA_HIDDEN}
        size={PERSON}
        color={palette.slate}
        highlighted={doors && highlight.has('rosa')}
        reducedMotion={reducedMotion}
      />

      {/* The bridge from Mei to Rosa */}
      <Block
        position={[2.3, doors ? 0.08 : HIDDEN_Y, 1.9]}
        size={[4.2, 0.1, 0.3]}
        color={palette.pink}
        highlighted={doors && highlight.has('door')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
