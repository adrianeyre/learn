import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './tool-calling.meta';

/**
 * Building with LLMs · Tool Calling — an orange customer on the left, the slate café app in the middle and the
 * violet model on the right, with a teal menu_price till in front of the app. One message block travels the round
 * trip, along a beam in its own colour: an orange question to the model, a yellow tool call back to the app, a yellow
 * call down to the till (whose lamp lights), a teal £3.30 result to the model, and an orange answer back to the
 * customer. Under reduced motion every block jumps straight to its place for the shot.
 */

const CUSTOMER_X = -5;
const APP_X = -1.5;
const MODEL_X = 3.5;
const TOOL: Vec3 = [APP_X, 0.5, 2.6];
const LANE_Y = 1.9;
const HIDDEN_Y = -3;

/** Where the message is, its colour, and the beam it travelled along, for each shot. */
interface Leg {
  at: Vec3;
  color: string;
  beam: { from: number; to: number } | 'down' | null;
}

function legFor(stepId: string | null): Leg {
  switch (stepId) {
    case 'question-in':
      return { at: [MODEL_X - 1.1, LANE_Y, 0], color: palette.orange, beam: { from: CUSTOMER_X, to: MODEL_X } };
    case 'model-asks-for-a-tool':
      return { at: [APP_X + 0.8, LANE_Y, 0], color: palette.yellow, beam: { from: APP_X, to: MODEL_X } };
    case 'app-runs-the-tool':
      return { at: [TOOL[0], TOOL[1] + 0.85, TOOL[2]], color: palette.yellow, beam: 'down' };
    case 'result-goes-back':
      return { at: [MODEL_X - 1.1, LANE_Y, 0], color: palette.teal, beam: { from: APP_X, to: MODEL_X } };
    case 'model-answers':
      return { at: [CUSTOMER_X + 0.8, LANE_Y, 0], color: palette.orange, beam: { from: CUSTOMER_X, to: MODEL_X } };
    default:
      return { at: [CUSTOMER_X, 1.95, 0], color: palette.orange, beam: null };
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const leg = legFor(stepId);
  const toolRunning = stepId === 'app-runs-the-tool';
  const lane = leg.beam !== null && leg.beam !== 'down' ? leg.beam : null;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The customer, the café app and the model, in a row */}
      <Block
        position={[CUSTOMER_X, 0.6, 0]}
        size={[1, 1.2, 1]}
        color={palette.orange}
        highlighted={highlight.has('customer')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[APP_X, 0.8, 0]}
        size={[1.6, 1.6, 1.2]}
        color={palette.slate}
        highlighted={highlight.has('app')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[MODEL_X, 0.8, 0]}
        size={[1.6, 1.6, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('model')}
        reducedMotion={reducedMotion}
      />

      {/* The menu_price tool: a teal till in front of the app, with a lamp that lights while it runs */}
      <Block
        position={TOOL}
        size={[1.4, 1, 1]}
        color={palette.teal}
        highlighted={highlight.has('tool')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[TOOL[0] + 0.45, TOOL[1] + 0.65, TOOL[2] - 0.2]}
        size={[0.3, 0.3, 0.3]}
        color={toolRunning ? palette.yellow : palette.floor}
        highlighted={toolRunning && highlight.has('tool')}
        reducedMotion={reducedMotion}
      />

      {/* The beam the message travelled along in this shot: across the row, or down from the app to the till */}
      <Block
        position={lane ? [(lane.from + lane.to) / 2, LANE_Y - 0.35, 0] : [0, HIDDEN_Y, 0]}
        size={[lane ? lane.to - lane.from : 1, 0.06, 0.06]}
        color={leg.color}
        reducedMotion={reducedMotion}
      />
      <Block
        position={leg.beam === 'down' ? [APP_X, 0.15, (0.6 + TOOL[2] - 0.5) / 2] : [APP_X, HIDDEN_Y, 1]}
        size={[0.06, 0.06, TOOL[2] - 0.5 - 0.6]}
        color={leg.color}
        reducedMotion={reducedMotion}
      />

      {/* The message itself: question, tool call, result or answer */}
      <Block
        position={leg.at}
        size={[0.55, 0.4, 0.4]}
        color={leg.color}
        highlighted={highlight.has('message')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
