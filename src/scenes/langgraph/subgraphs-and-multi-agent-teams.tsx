import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './subgraphs-and-multi-agent-teams.meta';

/**
 * LangGraph · Subgraphs & Multi-Agent Teams — a supervisor in front of two desks, each a see-through box with a small
 * graph inside. A job goes out to one desk and a report comes back from the other; one checkpointer lies under them
 * all; and two stacks compare the model calls of the team and of a single agent.
 */

const HIDDEN_Y = -2;
const DESK_Z = -1.6;
const BOOKINGS_X = -2.8;
const ORDERS_X = 2.8;
const TEAM_CALLS = 8;
const AGENT_CALLS = 4;

const at = (position: Vec3, show: boolean): Vec3 => (show ? position : [position[0], HIDDEN_Y, position[2]]);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const id = stepId ?? '';
  const showWrapper = id === 'wrapper' || id === 'supervisor';
  const showBase = id === 'saving-and-streaming';
  const working = id === 'supervisor';
  const showCost = id === 'cost';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The outer graph's checkpointer, under everything */}
      <Block
        position={at([0, 0.05, -0.4], showBase)}
        size={[9, 0.1, 5]}
        color={palette.teal}
        highlighted={highlight.has('base')}
        reducedMotion={reducedMotion}
      />

      {/* The supervisor */}
      <Block
        position={[0, 0.7, 1]}
        size={[1.5, 1.2, 1.1]}
        color={palette.violet}
        highlighted={highlight.has('supervisor')}
        reducedMotion={reducedMotion}
      />

      {/* The bookings desk: a model and two tools */}
      <Block
        position={[BOOKINGS_X, 0.8, DESK_Z]}
        size={[3, 1.4, 1.8]}
        color={palette.teal}
        opacity={0.25}
        highlighted={highlight.has('bookings')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[BOOKINGS_X - 0.8, 0.55, DESK_Z]}
        size={[0.8, 0.8, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('bookings')}
        reducedMotion={reducedMotion}
      />
      {[0.3, 0.95].map((x) => (
        <Block
          key={`bookings-tool-${x}`}
          position={[BOOKINGS_X + x, 0.4, DESK_Z]}
          size={[0.45, 0.5, 0.7]}
          color={palette.teal}
          highlighted={highlight.has('bookings')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The orders desk: a model and one tool, behind its wrapper */}
      <Block
        position={[ORDERS_X, 0.8, DESK_Z]}
        size={[3, 1.4, 1.8]}
        color={palette.orange}
        opacity={0.25}
        highlighted={highlight.has('orders')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ORDERS_X - 0.6, 0.55, DESK_Z]}
        size={[0.8, 0.8, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('orders')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ORDERS_X + 0.6, 0.4, DESK_Z]}
        size={[0.5, 0.5, 0.7]}
        color={palette.orange}
        highlighted={highlight.has('orders')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at([ORDERS_X, 0.6, DESK_Z + 1.2], showWrapper)}
        size={[2.6, 1, 0.15]}
        color={palette.pink}
        opacity={0.6}
        highlighted={highlight.has('wrapper')}
        reducedMotion={reducedMotion}
      />

      {/* A job on its way out, and a report on its way back */}
      <Block
        position={at([-1.5, 0.35, 0], working)}
        size={[0.6, 0.3, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('job')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at([1.4, 0.35, 0.2], working)}
        size={[0.6, 0.3, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('report')}
        reducedMotion={reducedMotion}
      />

      {/* One slab for each model call: the team's, and a single agent's */}
      {Array.from({ length: TEAM_CALLS }, (_, i) => (
        <Block
          key={`team-${i}`}
          position={at([-2.6, 0.15 + i * 0.26, 2.6], showCost)}
          size={[1.2, 0.2, 0.8]}
          color={palette.yellow}
          highlighted={highlight.has('team-calls')}
          reducedMotion={reducedMotion}
        />
      ))}
      {Array.from({ length: AGENT_CALLS }, (_, i) => (
        <Block
          key={`agent-${i}`}
          position={at([2.6, 0.15 + i * 0.26, 2.6], showCost)}
          size={[1.2, 0.2, 0.8]}
          color={palette.yellow}
          highlighted={highlight.has('agent-calls')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
