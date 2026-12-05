import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './facilitating-the-room.meta';

/**
 * Running Great Meetings · Facilitating the Room — Kaner's diamond of participatory decision-making, lying on the
 * floor: grey business as usual, orange opening up, a wide yellow groan zone, teal closing down and a pink decision
 * point. You walk along it as the Lesson goes. Idea blocks spread out, jumble together in the groan zone, then settle
 * into three groups, and a decision block appears at the point.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const IDEA: Vec3 = [0.35, 0.35, 0.35];
const SLAB_H = 0.12;
const SLAB_W = 1.5;
const HIDDEN_Y = -0.6;

type Zone = 'usual' | 'diverge' | 'groan' | 'converge' | 'decision';

/** The diamond, left to right, as slabs whose depth grows then shrinks. */
const SLABS: { x: number; depth: number; zone: Zone; color: string }[] = [
  { x: -4.5, depth: 0.8, zone: 'usual', color: palette.slate },
  { x: -3, depth: 1.8, zone: 'diverge', color: palette.orange },
  { x: -1.5, depth: 2.8, zone: 'diverge', color: palette.orange },
  { x: 0, depth: 3.6, zone: 'groan', color: palette.yellow },
  { x: 1.5, depth: 2.8, zone: 'converge', color: palette.teal },
  { x: 3, depth: 1.8, zone: 'converge', color: palette.teal },
  { x: 4.5, depth: 0.8, zone: 'decision', color: palette.pink },
];

const ON_TOP = SLAB_H + IDEA[1] / 2;

/** Where each idea sits: spread out, jumbled in the groan zone, or in three groups. */
const IDEAS: { spread: Vec3; jumbled: Vec3; grouped: Vec3 }[] = [
  { spread: [-3.2, ON_TOP, -0.6], jumbled: [-0.5, ON_TOP, -0.4], grouped: [1.2, ON_TOP, -0.9] },
  { spread: [-2.6, ON_TOP, 0.7], jumbled: [0.3, ON_TOP, 0.5], grouped: [1.6, ON_TOP, -0.9] },
  { spread: [-1.9, ON_TOP, -1.1], jumbled: [-0.2, ON_TOP, 0.9], grouped: [1.4, ON_TOP, -0.5] },
  { spread: [-1.4, ON_TOP, 1.2], jumbled: [0.5, ON_TOP, -0.8], grouped: [1.3, ON_TOP, 0.3] },
  { spread: [-0.8, ON_TOP, -1.3], jumbled: [0, ON_TOP, -1.2], grouped: [1.7, ON_TOP, 0.3] },
  { spread: [-0.4, ON_TOP, 1.6], jumbled: [-0.6, ON_TOP, 0.2], grouped: [2.8, ON_TOP, -0.2] },
  { spread: [0.3, ON_TOP, -0.2], jumbled: [0.6, ON_TOP, 0.1], grouped: [3.2, ON_TOP, -0.2] },
  { spread: [0.6, ON_TOP, 1.1], jumbled: [0.1, ON_TOP, -0.3], grouped: [3, ON_TOP, 0.2] },
];

const IDEA_COLORS = [palette.violet, palette.orange, palette.teal, palette.pink];

/** Where you stand along the diamond. */
function yourX(stepId: string | null): number {
  switch (stepId) {
    case 'opening-up':
      return -2.2;
    case 'the-groan-zone':
      return 0;
    case 'closing-down':
      return 3.8;
    default:
      return -4.5;
  }
}

function ideaPosition(stepId: string | null, idea: (typeof IDEAS)[number]): Vec3 {
  switch (stepId) {
    case 'opening-up':
      return idea.spread;
    case 'the-groan-zone':
      return idea.jumbled;
    case 'closing-down':
      return idea.grouped;
    default:
      return [idea.spread[0], HIDDEN_Y, idea.spread[2]];
  }
}

const TOMASZ: Vec3 = [-1, 0.75, -2.6];
const ALEX: Vec3 = [1, 0.75, -2.6];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const decided = stepId === 'closing-down';

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The diamond */}
      {SLABS.map((slab) => (
        <Block
          key={slab.x}
          position={[slab.x, SLAB_H / 2, 0]}
          size={[SLAB_W, SLAB_H, slab.depth]}
          color={slab.color}
          highlighted={highlight.has('zones') || highlight.has(slab.zone)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The ideas */}
      {IDEAS.map((idea, i) => (
        <Block
          key={i}
          position={ideaPosition(stepId, idea)}
          size={IDEA}
          color={IDEA_COLORS[i % IDEA_COLORS.length]!}
          highlighted={highlight.has('ideas')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The decision, at the point of the diamond */}
      <Block
        position={[4.5, decided ? SLAB_H + 0.3 : HIDDEN_Y, 0]}
        size={[0.6, 0.6, 0.6]}
        color={palette.pink}
        highlighted={decided && highlight.has('decision')}
        reducedMotion={reducedMotion}
      />

      {/* You, guiding the group along the diamond */}
      <Block
        position={[yourX(stepId), SLAB_H + PERSON[1] / 2, 0]}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />

      {/* Tomasz and Alex, beside the diamond */}
      <Block position={TOMASZ} size={PERSON} color={palette.slate} reducedMotion={reducedMotion} />
      <Block position={ALEX} size={PERSON} color={palette.slate} reducedMotion={reducedMotion} />
    </>
  );
}

export default defineScene({ ...meta, Model });
