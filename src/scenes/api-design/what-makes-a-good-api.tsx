import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './what-makes-a-good-api.meta';

/**
 * API Design · What Makes a Good API — the café's till, kitchen screen and delivery app stand in front of one grey
 * building, the ordering API, with yellow paths leading to its single front door. Requests travel the paths; four
 * signs for the qualities of a good API rise on the roof; the hurried first draft swaps the door for six mismatched
 * ones and leaks private data; last, many more phones queue up, all depending on the door.
 */

const BUILDING: Vec3 = [0, 1.25, -2.2];
// Anything tucked inside the building is hidden by it, so things that come and go slide in and out of it.
const INSIDE = -2.2;
const BELOW = -1;
const PATH_Z = -0.4;
const PATH_Y = 0.02;

const PATHS: { position: Vec3; size: Vec3 }[] = [
  { position: [-3.5, PATH_Y, 0.475], size: [0.25, 0.04, 1.75] },
  { position: [3.5, PATH_Y, 0.475], size: [0.25, 0.04, 1.75] },
  { position: [0, PATH_Y, PATH_Z], size: [7.25, 0.04, 0.25] },
  { position: [0, PATH_Y, 0.8], size: [0.25, 0.04, 3.8] },
];

const REQUESTS: Vec3[] = [
  [-3.5, 0.15, 0.3],
  [3.5, 0.15, 0],
  [0, 0.15, 1.6],
  [-1.8, 0.15, PATH_Z],
];

// The first draft's six endpoints: six doors, no two alike.
const DRAFT_DOORS: { x: number; size: Vec3; color: string }[] = [
  { x: -1.55, size: [0.45, 1.1, 0.1], color: palette.violet },
  { x: -0.95, size: [0.35, 1.5, 0.1], color: palette.orange },
  { x: -0.35, size: [0.5, 0.8, 0.1], color: palette.teal },
  { x: 0.3, size: [0.4, 1.3, 0.1], color: palette.yellow },
  { x: 0.9, size: [0.55, 0.95, 0.1], color: palette.pink },
  { x: 1.55, size: [0.3, 1.2, 0.1], color: '#ffffff' },
];

const QUALITY_COLOURS = [palette.teal, palette.yellow, palette.orange, palette.violet];

const MORE_PHONES: Vec3[] = [
  [-0.9, 0.5, 3.5],
  [0.9, 0.5, 3.5],
  [-1.8, 0.5, 3.8],
  [1.8, 0.5, 3.8],
  [-4.6, 0.5, 2.4],
  [4.6, 0.5, 2.4],
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const draft = stepId === 'the-first-draft';
  const travelling = stepId === 'what-an-api-is';
  const onDoorstep = stepId === 'first-request';
  const qualities = stepId === 'what-good-looks-like' || stepId === 'the-road-ahead';
  const crowd = stepId === 'the-road-ahead';

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The ordering API: one grey building */}
      <Block
        position={BUILDING}
        size={[4, 2.5, 2]}
        color="#8a8fa0"
        highlighted={highlight.has('api')}
        reducedMotion={reducedMotion}
      />

      {/* Its single front door, which the first draft swaps for six odd ones */}
      <Block
        position={[0, 0.75, draft ? INSIDE : -1.15]}
        size={[0.9, 1.5, 0.12]}
        color={palette.violet}
        highlighted={highlight.has('door')}
        reducedMotion={reducedMotion}
      />
      {DRAFT_DOORS.map((door) => (
        <Block
          key={`draft-door-${door.x}`}
          position={[door.x, door.size[1] / 2, draft ? -1.15 : INSIDE]}
          size={door.size}
          color={door.color}
          highlighted={highlight.has('draft-doors')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A scrap of private data, the cost price, leaking out of the first draft */}
      <Block
        position={draft ? [2.3, 0.15, -0.9] : [2.3, 0.15, INSIDE]}
        size={[0.4, 0.3, 0.3]}
        color={palette.pink}
        highlighted={highlight.has('leak')}
        reducedMotion={reducedMotion}
      />

      {/* Four signs on the roof: consistent, predictable, hard to misuse, documented */}
      {QUALITY_COLOURS.map((color, i) => (
        <Block
          key={`quality-${color}`}
          position={[-1.35 + i * 0.9, qualities ? 2.9 : 1.6, -1.6]}
          size={[0.7, 0.7, 0.15]}
          color={color}
          highlighted={highlight.has('qualities')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Yellow paths from every client to the one front door */}
      {PATHS.map((path) => (
        <Block
          key={`path-${path.position.join(',')}`}
          position={path.position}
          size={path.size}
          color={palette.yellow}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The till: an orange counter with a slate screen */}
      <Block
        position={[-3.5, 0.5, 1.8]}
        size={[1.4, 1, 0.9]}
        color={palette.orange}
        highlighted={highlight.has('clients')}
        reducedMotion={reducedMotion}
      />
      <Block position={[-3.5, 1.2, 1.8]} size={[0.6, 0.4, 0.1]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The kitchen screen: a teal screen on a stand */}
      <Block position={[3.5, 0.6, 1.8]} size={[0.15, 1.2, 0.15]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[3.5, 1.4, 1.8]}
        size={[1.4, 0.8, 0.12]}
        color={palette.teal}
        highlighted={highlight.has('clients')}
        reducedMotion={reducedMotion}
      />

      {/* The delivery app: a pink phone standing on its end */}
      <Block
        position={[0, 0.5, 3]}
        size={[0.5, 1, 0.12]}
        color={palette.pink}
        highlighted={highlight.has('clients')}
        reducedMotion={reducedMotion}
      />

      {/* Requests travelling along the paths */}
      {REQUESTS.map((at) => (
        <Block
          key={`request-${at.join(',')}`}
          position={travelling ? at : [at[0], BELOW, at[2]]}
          size={[0.22, 0.22, 0.22]}
          color="#ffffff"
          highlighted={highlight.has('request')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={onDoorstep ? [0, 0.15, -0.7] : [0, BELOW, -0.7]}
        size={[0.26, 0.26, 0.26]}
        color="#ffffff"
        highlighted={highlight.has('request')}
        reducedMotion={reducedMotion}
      />

      {/* Many more clients, all depending on the same door */}
      {MORE_PHONES.map((at) => (
        <Block
          key={`phone-${at.join(',')}`}
          position={crowd ? at : [at[0], BELOW - 0.5, at[2]]}
          size={[0.4, 0.8, 0.1]}
          color={palette.pink}
          highlighted={highlight.has('clients')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
