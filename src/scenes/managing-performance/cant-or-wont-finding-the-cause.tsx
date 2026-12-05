import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './cant-or-wont-finding-the-cause.meta';

/**
 * Managing Performance · Can't or Won't? Finding the Cause — Mager and Pipe's analysis as a path from the gap (violet)
 * through four gates: clarity (yellow), skill (teal), obstacles (orange) and consequences (pink). A marker walks the
 * path one gate per Step; at the end a fix rises in front of each gate, with the skill fix see-through because Alex
 * could already do it.
 */

const MARKER: Vec3 = [0.4, 0.8, 0.4];
const POST: Vec3 = [0.22, 1.4, 0.22];
const BAR: Vec3 = [1.2, 0.22, 0.22];
const PATH: Vec3 = [9.6, 0.06, 0.8];
const FIX: Vec3 = [0.5, 0.5, 0.5];
const HIDDEN_Y = -0.6;

/** The four gates, left to right, and the Step that visits each. */
const GATES = [
  { id: 'clarity', x: -2.4, color: palette.yellow, step: 'is-it-clear' },
  { id: 'skill', x: -0.8, color: palette.teal, step: 'could-they-do-it' },
  { id: 'obstacles', x: 0.8, color: palette.orange, step: 'whats-in-the-way' },
  { id: 'consequences', x: 2.4, color: palette.pink, step: 'what-happens-when-they-do' },
] as const;

const GAP_X = -4.2;
const END_X = 4.2;

/** Where the marker stands: beside the gap, at a gate, or at the end of the path. */
function markerX(stepId: string | null): number {
  if (stepId === 'choosing-what-to-do') return END_X;
  const gate = GATES.find((g) => g.step === stepId);
  return gate ? gate.x : GAP_X + 0.9;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const fixes = stepId === 'choosing-what-to-do';

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The path */}
      <Block position={[0, PATH[1] / 2, 0]} size={PATH} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The gap, described first */}
      <Block
        position={[GAP_X, 0.4, 0]}
        size={[0.8, 0.8, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('gap')}
        reducedMotion={reducedMotion}
      />

      {/* The four gates: two posts and a bar each */}
      {GATES.map((gate) => {
        const lit = highlight.has(gate.id);
        return (
          <group key={gate.id}>
            <Block
              position={[gate.x - 0.5, POST[1] / 2, 0]}
              size={POST}
              color={gate.color}
              highlighted={lit}
              reducedMotion={reducedMotion}
            />
            <Block
              position={[gate.x + 0.5, POST[1] / 2, 0]}
              size={POST}
              color={gate.color}
              highlighted={lit}
              reducedMotion={reducedMotion}
            />
            <Block
              position={[gate.x, POST[1] + BAR[1] / 2, 0]}
              size={BAR}
              color={gate.color}
              highlighted={lit}
              reducedMotion={reducedMotion}
            />
            {/* The fix for this cause; skill's stays see-through, because it wasn't the cause */}
            <Block
              position={[gate.x, fixes ? FIX[1] / 2 : HIDDEN_Y, 1.4]}
              size={FIX}
              color={gate.color}
              opacity={gate.id === 'skill' ? 0.35 : 1}
              highlighted={fixes && highlight.has('fixes') && gate.id !== 'skill'}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* The marker, walking the path */}
      <Block
        position={[markerX(stepId), MARKER[1] / 2 + PATH[1], 0]}
        size={MARKER}
        color={palette.violet}
        highlighted={highlight.has('marker')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
