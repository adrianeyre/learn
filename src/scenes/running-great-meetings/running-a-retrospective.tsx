import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './running-a-retrospective.meta';

/**
 * Running Great Meetings · Running a Retrospective — Derby and Larsen's five stages as stepping stones: set the
 * stage (orange), gather data (yellow), generate insights (teal), decide what to do (pink) and close (slate). Kerth's
 * Prime Directive rises as a see-through base under the whole path. You walk from stone to stone; a timeline of
 * sticky notes appears behind the data and insight stones, and just two actions sit on the decide stone.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const STONE: Vec3 = [1.3, 0.2, 1.3];
const NOTE: Vec3 = [0.3, 0.3, 0.06];
const BASE_H = 0.1;
const HIDDEN_Y = -0.8;

type Stage = 'set-the-stage' | 'gather-data' | 'generate-insights' | 'decide' | 'close';

/** The five stones, left to right. */
const STONES: { id: Stage; x: number; color: string }[] = [
  { id: 'set-the-stage', x: -3.2, color: palette.orange },
  { id: 'gather-data', x: -1.6, color: palette.yellow },
  { id: 'generate-insights', x: 0, color: palette.teal },
  { id: 'decide', x: 1.6, color: palette.pink },
  { id: 'close', x: 3.2, color: palette.slate },
];

function stoneX(id: Stage): number {
  return STONES.find((s) => s.id === id)?.x ?? 0;
}

/** Where you stand: before the path, or on a stone. */
function yourPosition(stepId: string | null, base: boolean): Vec3 {
  const onStone = (base ? BASE_H : 0) + STONE[1] + PERSON[1] / 2;
  switch (stepId) {
    case 'set-the-stage':
      return [stoneX('set-the-stage'), onStone, 0];
    case 'gather-data-and-generate-insights':
      return [stoneX('generate-insights'), onStone, 0];
    case 'decide-what-to-do':
      return [stoneX('decide'), onStone, 0];
    case 'close-the-retro':
      return [stoneX('close'), onStone, 0];
    default:
      return [-4.6, PERSON[1] / 2, 0];
  }
}

/** The sticky-note timeline behind the data and insight stones. */
const NOTES_X = [-2.2, -1.7, -1.2, -0.7, -0.2, 0.3];
const NOTES_Y = [0.9, 1.2, 0.8, 1.3, 1.0, 0.9];

const TEAM: Vec3[] = [
  [-1.6, 0.75, 2.2],
  [0, 0.75, 2.2],
  [1.6, 0.75, 2.2],
];

const AFTER_PRIME = new Set([
  'the-prime-directive',
  'set-the-stage',
  'gather-data-and-generate-insights',
  'decide-what-to-do',
  'close-the-retro',
]);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const base = stepId !== null && AFTER_PRIME.has(stepId);
  const notes =
    stepId === 'gather-data-and-generate-insights' || stepId === 'decide-what-to-do' || stepId === 'close-the-retro';
  const actions = stepId === 'decide-what-to-do' || stepId === 'close-the-retro';
  const lift = base ? BASE_H : 0;

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The Prime Directive, under the whole path */}
      <Block
        position={[0, base ? BASE_H / 2 : HIDDEN_Y, 0]}
        size={[9, BASE_H, 2.4]}
        color={palette.violet}
        opacity={0.3}
        highlighted={base && highlight.has('base')}
        reducedMotion={reducedMotion}
      />

      {/* The five stages */}
      {STONES.map((stone) => (
        <Block
          key={stone.id}
          position={[stone.x, lift + STONE[1] / 2, 0]}
          size={STONE}
          color={stone.color}
          highlighted={highlight.has('stones') || highlight.has(stone.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The timeline of sticky notes */}
      {NOTES_X.map((x, i) => (
        <Block
          key={x}
          position={[x, notes ? NOTES_Y[i]! : HIDDEN_Y, -1]}
          size={NOTE}
          color={i % 2 === 0 ? palette.yellow : palette.teal}
          highlighted={notes && highlight.has('notes')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Just two actions on the decide stone */}
      {[-0.3, 0.3].map((dz) => (
        <Block
          key={dz}
          position={[stoneX('decide') + 0.35, actions ? lift + STONE[1] + 0.15 : HIDDEN_Y, dz]}
          size={[0.3, 0.3, 0.3]}
          color={palette.violet}
          highlighted={actions && highlight.has('actions')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* You, walking the path */}
      <Block
        position={yourPosition(stepId, base)}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />

      {/* Alex, Rosa and Kwame, beside the path */}
      {TEAM.map((position) => (
        <Block
          key={position[0]}
          position={position}
          size={PERSON}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
