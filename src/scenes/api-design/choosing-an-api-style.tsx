import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './choosing-an-api-style.meta';

/**
 * API Design · Choosing a Style — the café's code in the middle with four ways in: a row of REST doors on the left,
 * one RPC hatch at the front, one GraphQL window on the right, and an event bell with two listeners at the back.
 * Each Step sends Sam's latte (a white cup) through one of them.
 */

const CUP = '#fff7ea';
const REST_DOORS: Vec3[] = [
  [-2.6, 0, -1.1],
  [-2.6, 0, 0],
  [-2.6, 0, 1.1],
];
const RPC: Vec3 = [0, 0, 2.2];
const GRAPHQL: Vec3 = [2.6, 0, 0];
const BELL: Vec3 = [0, 2.1, -0.6];
const KITCHEN: Vec3 = [-1.8, 0, -3.6];
const LOYALTY: Vec3 = [1.8, 0, -3.6];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const all = stepId === 'one-order-four-ways';
  const rest = stepId === 'rest-resources';
  const rpc = stepId === 'rpc-calls';
  const graphql = stepId === 'graphql-queries';
  const events = stepId === 'events-announce';
  const bellUp = all || events || stepId === 'choosing-a-style' || stepId === 'look-back-and-where-next';

  // A cup waits outside each way in, then moves inside when its Step plays.
  const cup = (outside: Vec3, inside: Vec3, goesIn: boolean, shown: boolean): Vec3 =>
    !shown ? [outside[0], -1, outside[2]] : goesIn ? inside : outside;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The café's code, the same underneath every style */}
      <Block position={[0, 0.7, 0]} size={[3.6, 1.4, 3.2]} color={palette.violet} reducedMotion={reducedMotion} />

      {/* REST: one door for each resource URL */}
      {REST_DOORS.map((door) => (
        <Block
          key={`door-${door[2]}`}
          position={[door[0] - 0.25, 0.65, door[2]]}
          size={[0.2, 1.3, 0.8]}
          color={palette.orange}
          highlighted={highlight.has('rest')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={cup([-4.2, 0.25, 0], [-2.1, 0.25, 0], rest, all || rest)}
        size={[0.35, 0.5, 0.35]}
        color={CUP}
        reducedMotion={reducedMotion}
      />

      {/* RPC: one hatch, and a note naming the procedure */}
      <Block
        position={[RPC[0], 0.8, RPC[2] - 0.55]}
        size={[1.1, 0.8, 0.2]}
        color={palette.teal}
        highlighted={highlight.has('rpc')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={cup([0.4, 0.25, 3.6], [0.4, 0.25, 1.2], rpc, all || rpc)}
        size={[0.35, 0.5, 0.35]}
        color={CUP}
        reducedMotion={reducedMotion}
      />
      <Block
        position={rpc ? [-0.25, 0.85, 1.2] : [-0.25, -1, 3.6]}
        size={[0.5, 0.06, 0.35]}
        color="#ffffff"
        highlighted={highlight.has('note')}
        reducedMotion={reducedMotion}
      />

      {/* GraphQL: one window, and a tray carrying only the fields asked for */}
      <Block
        position={[GRAPHQL[0] - 0.75, 1, GRAPHQL[2]]}
        size={[0.2, 0.8, 1.1]}
        color={palette.pink}
        highlighted={highlight.has('graphql')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={cup([4.2, 0.25, 0.9], [1.6, 0.25, 0.9], graphql, all || graphql)}
        size={[0.35, 0.5, 0.35]}
        color={CUP}
        reducedMotion={reducedMotion}
      />
      <Block
        position={graphql ? [3.3, 0.9, 0] : [1.6, -1, 0]}
        size={[1, 0.08, 0.9]}
        color={palette.slate}
        highlighted={highlight.has('tray')}
        reducedMotion={reducedMotion}
      />
      {[-0.3, 0, 0.3].map((dz) => (
        <Block
          key={`field-${dz}`}
          position={graphql ? [3.3, 1.05, dz] : [1.6, -1, dz]}
          size={[0.2, 0.2, 0.2]}
          color={palette.yellow}
          highlighted={highlight.has('tray')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Events: a bell on the café, and two listeners that hear it */}
      <Block
        position={bellUp ? BELL : [BELL[0], 0.5, BELL[2]]}
        size={[0.6, 0.5, 0.6]}
        color={palette.yellow}
        highlighted={highlight.has('bell')}
        reducedMotion={reducedMotion}
      />
      {[KITCHEN, LOYALTY].map((at) => (
        <Block
          key={`listener-${at[0]}`}
          position={[at[0], 0.45, at[2]]}
          size={[1, 0.9, 0.8]}
          color={palette.slate}
          highlighted={highlight.has('listeners')}
          reducedMotion={reducedMotion}
        />
      ))}
      {[KITCHEN, LOYALTY].map((at) => (
        <Block
          key={`note-${at[0]}`}
          position={events ? [at[0], 1.2, at[2]] : [BELL[0], -1, BELL[2]]}
          size={[0.24, 0.24, 0.24]}
          color={palette.yellow}
          highlighted={highlight.has('bell')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
