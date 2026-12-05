import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './ratings-and-calibration.meta';

/**
 * Managing Performance · Ratings and Calibration — a behaviourally anchored rating scale as a five-step staircase,
 * with an anchor plate in front of each step. Likeability first lifts Tomasz to the top step; once the anchors appear
 * he's rated against them and lands on 4, with evidence beside him, and in calibration Rosa joins him on the same step.
 */

const PERSON: Vec3 = [0.4, 1.2, 0.4];
const STEP_W = 1.4;
const STEP_D = 1.6;
const RISE = 0.3;
const ANCHOR: Vec3 = [1.2, 0.1, 0.5];
const EVIDENCE: Vec3 = [0.3, 0.3, 0.3];
const HIDDEN_Y = -1;

/** The five levels, 1 to 5, left to right; each is one step higher. */
const LEVEL_COLOURS = [palette.slate, palette.pink, palette.yellow, palette.teal, palette.violet] as const;

interface Level {
  n: number;
  x: number;
  height: number;
  color: string;
}

function level(n: number): Level {
  return { n, x: -3 + (n - 1) * 1.5, height: RISE * n, color: LEVEL_COLOURS[n - 1] ?? palette.slate };
}

const LEVELS: Level[] = [1, 2, 3, 4, 5].map(level);

/** Standing on top of a level, nudged sideways so two people can share a step. */
function onLevel(n: number, dx = 0): Vec3 {
  const l = level(n);
  return [l.x + dx, l.height + PERSON[1] / 2, -0.2];
}

const FOOT: Vec3 = [-4.6, PERSON[1] / 2, 0];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const liked = stepId === 'likeability-is-not-performance';
  const anchors =
    stepId === 'behaviourally-anchored-scales' ||
    stepId === 'rating-against-the-anchors' ||
    stepId === 'calibration' ||
    stepId === 'calibrating-fairly';
  const rated = stepId === 'rating-against-the-anchors' || stepId === 'calibration' || stepId === 'calibrating-fairly';
  const rosa = stepId === 'calibration' || stepId === 'calibrating-fairly';

  const tomasz: Vec3 = liked
    ? [level(5).x, level(5).height + 0.4 + PERSON[1] / 2, -0.2]
    : rated
      ? onLevel(4, rosa ? -0.35 : 0)
      : FOOT;

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The staircase: one step per level */}
      {LEVELS.map((l) => (
        <Block
          key={`level-${l.n}`}
          position={[l.x, l.height / 2, 0]}
          size={[STEP_W, l.height, STEP_D]}
          color={l.color}
          highlighted={highlight.has('levels')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* An anchor plate in front of each step */}
      {LEVELS.map((l) => (
        <Block
          key={`anchor-${l.n}`}
          position={[l.x, anchors ? ANCHOR[1] / 2 : HIDDEN_Y, 1.4]}
          size={ANCHOR}
          color={palette.orange}
          highlighted={anchors && (highlight.has('anchors') || highlight.has(`anchor-${l.n}`))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Likeability, lifting Tomasz to the top step */}
      <Block
        position={[level(5).x, liked ? level(5).height + 0.2 : HIDDEN_Y, -0.2]}
        size={[0.8, 0.4, 0.8]}
        color={palette.pink}
        highlighted={liked && highlight.has('likeable')}
        reducedMotion={reducedMotion}
      />

      {/* Tomasz, and his evidence */}
      <Block
        position={tomasz}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('tomasz')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={
          rated
            ? [level(4).x - (rosa ? 0.35 : 0), level(4).height + EVIDENCE[1] / 2, 0.45]
            : [level(4).x, HIDDEN_Y, 0.45]
        }
        size={EVIDENCE}
        color={palette.orange}
        highlighted={rated && highlight.has('evidence')}
        reducedMotion={reducedMotion}
      />

      {/* Rosa, and her evidence, in calibration */}
      <Block
        position={rosa ? onLevel(4, 0.35) : [level(4).x + 0.35, HIDDEN_Y, -0.2]}
        size={PERSON}
        color={palette.slate}
        highlighted={rosa && highlight.has('rosa')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[level(4).x + 0.35, rosa ? level(4).height + EVIDENCE[1] / 2 : HIDDEN_Y, 0.45]}
        size={EVIDENCE}
        color={palette.orange}
        highlighted={rosa && highlight.has('evidence')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
