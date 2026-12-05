import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './why-change-is-hard.meta';

/**
 * Leading Through Change · Why Change Is Hard — Bridges' transition model as three floor zones: an ending (pink), a
 * wide neutral zone (yellow) and a new beginning (teal). The change, the new till, is a single block at the start.
 * The team walk into the zones and, in the last shot, spread out at different places, with you furthest ahead.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const ZONE_H = 0.12;
const DEPTH = 3;
const HIDDEN_Y = -1;

/** The three zones, left to right. */
const ZONES = [
  { id: 'ending', x: -3.6, width: 2.6, color: palette.pink },
  { id: 'neutral', x: 0, width: 4.4, color: palette.yellow },
  { id: 'beginning', x: 3.6, width: 2.6, color: palette.teal },
] as const;

const STANDING_Y = ZONE_H + PERSON[1] / 2;

type Who = 'rosa' | 'mei' | 'kwame' | 'you';

/** Where each person stands: together at the start, then spread out across the zones. */
const START: Record<Who, number> = { rosa: -4.4, mei: -3.8, kwame: -3.2, you: -2.6 };
const NEUTRAL: Record<Who, number> = { rosa: -1.4, mei: -0.5, kwame: 0.4, you: 1.3 };
const SPREAD: Record<Who, number> = { rosa: -3.8, mei: -0.2, kwame: 3.0, you: 4.4 };
const Z: Record<Who, number> = { rosa: 0.6, mei: -0.6, kwame: 0.6, you: -0.6 };

/** The old things being let go of, behind the ending. */
const LOSSES: Vec3[] = [
  [-4.4, 0.3, -2.1],
  [-3.6, 0.3, -2.1],
  [-2.8, 0.3, -2.1],
];

/** Purpose, picture, plan and part, in the new beginning. */
const FOUR_PS: Vec3[] = [
  [2.8, 0.3, -1.1],
  [3.35, 0.3, -1.1],
  [3.9, 0.3, -1.1],
  [4.45, 0.3, -1.1],
];

function placeFor(stepId: string | null): Record<Who, number> {
  if (stepId === 'the-neutral-zone' || stepId === 'new-beginnings') return NEUTRAL;
  if (stepId === 'different-people-different-places') return SPREAD;
  return START;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const tillShown = stepId !== null;
  const lossesShown = stepId === 'endings-come-first';
  const psShown = stepId === 'new-beginnings' || stepId === 'different-people-different-places';
  const place = placeFor(stepId);

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The three zones of the transition */}
      {ZONES.map((zone) => (
        <Block
          key={zone.id}
          position={[zone.x, ZONE_H / 2, 0]}
          size={[zone.width, ZONE_H, DEPTH]}
          color={zone.color}
          highlighted={highlight.has(zone.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The change: the new till, a single moment at the start */}
      <Block
        position={[-5.4, tillShown ? 0.5 : HIDDEN_Y, 0]}
        size={[0.7, 1, 0.7]}
        color={palette.violet}
        highlighted={tillShown && highlight.has('till')}
        reducedMotion={reducedMotion}
      />

      {/* What's being let go of: see-through, behind the ending */}
      {LOSSES.map(([x, y, z]) => (
        <Block
          key={`loss-${x}`}
          position={[x, lossesShown ? y : HIDDEN_Y, z]}
          size={[0.5, 0.5, 0.5]}
          color={palette.slate}
          opacity={0.4}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The four Ps of a new beginning */}
      {FOUR_PS.map(([x, y, z]) => (
        <Block
          key={`p-${x}`}
          position={[x, psShown ? y : HIDDEN_Y, z]}
          size={[0.4, 0.5, 0.4]}
          color={palette.orange}
          highlighted={psShown && highlight.has('four-ps')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The team, in grey, and you, in purple */}
      {(Object.keys(START) as Who[]).map((who) => (
        <Block
          key={who}
          position={[place[who], STANDING_Y, Z[who]]}
          size={PERSON}
          color={who === 'you' ? palette.violet : palette.slate}
          highlighted={highlight.has('people')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
