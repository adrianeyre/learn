import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './the-agent-loop.meta';

/**
 * AI Agents & Tool Use · The Agent Loop — the loop as a rectangular track joining the model (front left), the tools
 * (front right) and the conversation (back). The conversation grows a slab on every step; without a limit it reaches
 * the red context window ceiling. Then a row of six step boxes and a red gate make the loop stop, and two exits show
 * the stop conditions: "answered" and "step limit".
 */

const HIDDEN_Y = -2;
const TRACK_Y = 0.06;
const FRONT_Z = 2.1;
const BACK_Z = -2.6;
const SIDE_X = 4.2;

const CONVERSATION_Z = -1.8;
const SLAB_HEIGHT = 0.18;
const SLAB_GAP = 0.22;
const MAX_SLABS = 12;

/** How many message slabs the conversation holds in each shot. */
const SLABS: Record<string, number> = {
  'round-and-round': 3,
  'the-loop-in-code': 5,
  'without-a-limit': 12,
  'add-a-step-limit': 7,
  'clear-stop-conditions': 3,
};

/** Where the yellow marker sits on the track in each shot. */
const MARKER: Record<string, Vec3> = {
  'round-and-round': [0, 0.3, FRONT_Z],
  'the-loop-in-code': [SIDE_X, 0.3, 0],
  'without-a-limit': [-SIDE_X, 0.3, -1],
  'add-a-step-limit': [-SIDE_X, 0.3, 1.1],
  'clear-stop-conditions': [-5.6, 0.35, 1.2],
};

/** How many of the six step boxes are lit in each shot (none shown before the step limit exists). */
const STEPS_USED: Record<string, number> = {
  'add-a-step-limit': 6,
  'clear-stop-conditions': 2,
};

const at = (position: Vec3, show: boolean): Vec3 => (show ? position : [position[0], HIDDEN_Y, position[2]]);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const id = stepId ?? '';
  const slabs = SLABS[id] ?? 1;
  const showCeiling = id === 'without-a-limit';
  const showLimit = id === 'add-a-step-limit' || id === 'clear-stop-conditions';
  const showAnswer = id === 'clear-stop-conditions';
  const marker = MARKER[id];
  const used = STEPS_USED[id] ?? 0;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The track: four rails making one lap */}
      <Block
        position={[0, TRACK_Y, FRONT_Z]}
        size={[2 * SIDE_X + 0.25, 0.08, 0.25]}
        color={palette.slate}
        highlighted={highlight.has('track')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, TRACK_Y, BACK_Z]}
        size={[2 * SIDE_X + 0.25, 0.08, 0.25]}
        color={palette.slate}
        highlighted={highlight.has('track')}
        reducedMotion={reducedMotion}
      />
      {[-SIDE_X, SIDE_X].map((x) => (
        <Block
          key={`rail-${x}`}
          position={[x, TRACK_Y, (FRONT_Z + BACK_Z) / 2]}
          size={[0.25, 0.08, FRONT_Z - BACK_Z]}
          color={palette.slate}
          highlighted={highlight.has('track')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The model: decides */}
      <Block
        position={[-3, 0.6, 1.1]}
        size={[1.4, 1.2, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('model')}
        reducedMotion={reducedMotion}
      />

      {/* The tools: act (stock, tables, order) */}
      {[2.4, 3, 3.6].map((x) => (
        <Block
          key={`tool-${x}`}
          position={[x, 0.4, 1.1]}
          size={[0.5, 0.8, 0.8]}
          color={palette.orange}
          highlighted={highlight.has('tools')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The conversation: one slab per message, growing every step */}
      {Array.from({ length: MAX_SLABS }, (_, i) => (
        <Block
          key={`slab-${i}`}
          position={at([0, 0.15 + i * SLAB_GAP, CONVERSATION_Z], i < slabs)}
          size={[1.8, SLAB_HEIGHT, 1.2]}
          color={palette.teal}
          highlighted={highlight.has('conversation')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The context window: a ceiling the conversation can't pass */}
      <Block
        position={at([0, 2.74, CONVERSATION_Z], showCeiling)}
        size={[2.6, 0.08, 1.7]}
        color={palette.pink}
        opacity={0.8}
        highlighted={highlight.has('ceiling')}
        reducedMotion={reducedMotion}
      />

      {/* The marker: where the loop is on its lap */}
      <Block
        position={marker ?? [0, HIDDEN_Y, FRONT_Z]}
        size={[0.35, 0.35, 0.35]}
        color={palette.yellow}
        reducedMotion={reducedMotion}
      />

      {/* The step counter: six boxes, lit as steps are used */}
      {Array.from({ length: 6 }, (_, i) => (
        <Block
          key={`step-${i}`}
          position={at([-2.5 + i, 0.12, 3.2], showLimit)}
          size={[0.7, 0.2, 0.5]}
          color={i < used ? palette.yellow : palette.slate}
          highlighted={highlight.has('counter') && i < used}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The step limit gate, across the track on the way back to the model */}
      <Block
        position={at([-SIDE_X, 0.45, 0.5], showLimit)}
        size={[0.9, 0.8, 0.15]}
        color={palette.pink}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />

      {/* The answer exit, beside the model */}
      <Block
        position={at([-5.6, 0.1, 1.1], showAnswer)}
        size={[1.2, 0.1, 0.8]}
        color={palette.teal}
        highlighted={highlight.has('answer')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
