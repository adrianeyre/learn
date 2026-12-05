import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './diagnosing-the-challenge.meta';

/**
 * Setting Direction · Diagnosing the Challenge — Rumelt's strategy kernel as three squares on the floor, left to
 * right: diagnosis (pink), guiding policy (yellow) and coherent actions (teal), joined by two short paths. The café's
 * data (a takings bar chart and the morning queue, with one person in five stepping away) appears on the diagnosis
 * square, then the crux rises out of it, then the guiding policy post and three actions that sit side by side. On the
 * last Step, two bits of bad strategy (a cloud of fluff and a lone goal block) float off to the side.
 */

const TILE: Vec3 = [2.8, 0.1, 2.8];
const PERSON: Vec3 = [0.45, 1.5, 0.45];
const HIDDEN_Y = -1.2;
const GAP = 3.4;

const STEP_ORDER = [
  'the-strategy-kernel',
  'finding-the-crux',
  'writing-the-diagnosis',
  'guiding-policy-and-actions',
  'spotting-bad-strategy',
];

const PARTS: { id: string; x: number; color: string }[] = [
  { id: 'diagnosis', x: -GAP, color: palette.pink },
  { id: 'policy', x: 0, color: palette.yellow },
  { id: 'actions', x: GAP, color: palette.teal },
];

/** The morning queue: four people waiting in a line, and one in five stepping away. */
const QUEUE: Vec3[] = [
  [-GAP - 0.2, 0.35, -0.9],
  [-GAP - 0.2, 0.35, -0.35],
  [-GAP - 0.2, 0.35, 0.2],
  [-GAP - 0.2, 0.35, 0.75],
];
const LEAVER: Vec3 = [-GAP - 1.1, 0.35, 1.15];

/** The three coherent actions, side by side on the actions square. */
const ACTIONS: Vec3[] = [
  [GAP - 0.8, 0.35, 0],
  [GAP, 0.35, 0],
  [GAP + 0.8, 0.35, 0],
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId ? STEP_ORDER.indexOf(stepId) : -1;
  const showData = at >= 1;
  const showCrux = at >= 2;
  const showPolicy = at >= 3;
  const showBad = at === 4;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The kernel's three parts, left to right */}
      {PARTS.map((p) => (
        <Block
          key={p.id}
          position={[p.x, 0.05, 0]}
          size={TILE}
          color={p.color}
          highlighted={highlight.has(p.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Short paths joining diagnosis to policy, and policy to actions */}
      {[-GAP / 2, GAP / 2].map((x) => (
        <Block
          key={`path-${x}`}
          position={[x, 0.04, 0]}
          size={[0.6, 0.06, 0.4]}
          color={palette.slate}
          highlighted={highlight.has('paths')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Takings: a tall morning bar (about 60%) beside a shorter bar for the rest of the day */}
      <Block
        position={[-GAP + 0.6, showData ? 0.7 : HIDDEN_Y, -0.6]}
        size={[0.4, 1.2, 0.4]}
        color={palette.slate}
        highlighted={showData && highlight.has('takings')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-GAP + 1.1, showData ? 0.5 : HIDDEN_Y, -0.6]}
        size={[0.4, 0.8, 0.4]}
        color={palette.slate}
        opacity={0.6}
        highlighted={showData && highlight.has('takings')}
        reducedMotion={reducedMotion}
      />

      {/* The morning queue */}
      {QUEUE.map((q, i) => (
        <Block
          key={`queue-${i}`}
          position={showData ? q : [q[0], HIDDEN_Y, q[2]]}
          size={[0.35, 0.6, 0.35]}
          color={palette.violet}
          highlighted={showData && highlight.has('queue')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={showData ? LEAVER : [LEAVER[0], HIDDEN_Y, LEAVER[2]]}
        size={[0.35, 0.6, 0.35]}
        color={palette.violet}
        opacity={0.6}
        highlighted={showData && highlight.has('leaver')}
        reducedMotion={reducedMotion}
      />

      {/* The crux: one block that rises out of the diagnosis */}
      <Block
        position={[-GAP + 0.8, showCrux ? 0.45 : HIDDEN_Y, 0.7]}
        size={[0.7, 0.7, 0.7]}
        color={palette.orange}
        highlighted={showCrux && highlight.has('crux')}
        reducedMotion={reducedMotion}
      />

      {/* Guiding policy: a tall post pointing the way */}
      <Block
        position={[0, showPolicy ? 0.9 : HIDDEN_Y, 0]}
        size={[0.35, 1.6, 0.35]}
        color={palette.orange}
        highlighted={showPolicy && highlight.has('signpost')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.45, showPolicy ? 1.45 : HIDDEN_Y, 0]}
        size={[1.0, 0.35, 0.12]}
        color={palette.orange}
        highlighted={showPolicy && highlight.has('signpost')}
        reducedMotion={reducedMotion}
      />

      {/* Coherent actions: three blocks that fit side by side */}
      {ACTIONS.map((a, i) => (
        <Block
          key={`action-${i}`}
          position={showPolicy ? a : [a[0], HIDDEN_Y, a[2]]}
          size={[0.7, 0.6, 0.7]}
          color={palette.violet}
          highlighted={showPolicy && highlight.has('coherent')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Bad strategy: a see-through cloud of fluff and a lone goal block, off the kernel */}
      <Block
        position={[-1.6, showBad ? 0.9 : HIDDEN_Y, -3.2]}
        size={[1.8, 0.9, 1.0]}
        color={palette.slate}
        opacity={0.35}
        highlighted={showBad && highlight.has('fluff')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.6, showBad ? 0.6 : HIDDEN_Y, -3.2]}
        size={[0.6, 1.0, 0.6]}
        color={palette.slate}
        highlighted={showBad && highlight.has('goal')}
        reducedMotion={reducedMotion}
      />

      {/* You, at the front */}
      <Block
        position={[0, PERSON[1] / 2, 3.6]}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
