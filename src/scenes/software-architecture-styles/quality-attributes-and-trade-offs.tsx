import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './quality-attributes-and-trade-offs.meta';

/**
 * Software Architecture Styles · Quality Attributes & Trade-offs — five upright sliders on a slate base, one per
 * quality of the café's app. Each shot moves the knobs: splitting the app pushes scalability up and pulls
 * maintainability and cost down; the menu cache pushes performance up and pulls correctness down, with a menu tag and
 * a bill that don't match; last, the knobs settle into the café's own ranking.
 */

const TRACK_HEIGHT = 3;
const LOW = 0.35;
const HIGH = 2.65;
const BELOW = -1;

type Quality = 'performance' | 'scalability' | 'maintainability' | 'cost' | 'correctness';

const SLIDERS: { id: Quality; x: number; color: string }[] = [
  { id: 'performance', x: -3, color: palette.orange },
  { id: 'scalability', x: -1.5, color: palette.teal },
  { id: 'maintainability', x: 0, color: palette.violet },
  { id: 'cost', x: 1.5, color: palette.yellow },
  { id: 'correctness', x: 3, color: palette.pink },
];

// How high each knob sits in each shot, from 0 (bottom) to 1 (top). Higher is better; for cost, higher is cheaper.
const MIDDLE: Record<Quality, number> = {
  performance: 0.5,
  scalability: 0.5,
  maintainability: 0.5,
  cost: 0.5,
  correctness: 0.5,
};
const LEVELS: Record<string, Record<Quality, number>> = {
  'trade-offs': { ...MIDDLE, scalability: 0.95, maintainability: 0.15, cost: 0.2 },
  'measure-the-cache': { ...MIDDLE, performance: 0.9, correctness: 0.15 },
  'see-the-stale-price': { ...MIDDLE, performance: 0.9, correctness: 0.15 },
  'rank-what-matters': { performance: 0.3, scalability: 0.15, maintainability: 0.8, cost: 0.55, correctness: 0.95 },
};

function knobY(level: number): number {
  return LOW + level * (HIGH - LOW);
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const levels = (stepId !== null && LEVELS[stepId]) || MIDDLE;
  const tags = stepId === 'see-the-stale-price';
  const tagX = 4.1;
  const menuTag: Vec3 = [tagX, 0.45, 0.2];
  const bill: Vec3 = [tagX + 0.75, 0.75, 0.2];

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The slate base all the sliders stand on */}
      <Block position={[0, 0.08, 0]} size={[7.6, 0.16, 1]} color={palette.slate} reducedMotion={reducedMotion} />

      {SLIDERS.map((slider) => (
        <group key={slider.id}>
          {/* The track */}
          <Block
            position={[slider.x, TRACK_HEIGHT / 2, -0.15]}
            size={[0.18, TRACK_HEIGHT, 0.18]}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />
          {/* The knob, which slides up and down the track */}
          <Block
            position={[slider.x, knobY(levels[slider.id]), 0.1]}
            size={[0.8, 0.4, 0.4]}
            color={slider.color}
            highlighted={highlight.has('knobs') || highlight.has(slider.id)}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* The menu tag (from the cache) and the bill (from the database) don't match */}
      <Block
        position={tags ? menuTag : [menuTag[0], BELOW, menuTag[2]]}
        size={[0.6, 0.7, 0.1]}
        color={palette.yellow}
        highlighted={highlight.has('tags')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={tags ? bill : [bill[0], BELOW, bill[2]]}
        size={[0.6, 1.3, 0.1]}
        color="#ffffff"
        highlighted={highlight.has('tags')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
