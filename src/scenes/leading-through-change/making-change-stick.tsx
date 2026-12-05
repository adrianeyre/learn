import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './making-change-stick.meta';

/**
 * Leading Through Change · Making Change Stick — Kotter's eight steps as a staircase rising left to right. The first
 * five lead to a launch flag; steps six to eight (wins, building on it, anchoring) come after. The team climb past the
 * launch, a see-through copy shows the slide back if victory is declared too soon, and a base grows under the stairs.
 */

const PERSON: Vec3 = [0.45, 1.3, 0.45];
const STEP_W = 1.05;
const STEP_RISE = 0.42;
const DEPTH = 2;
const BASE_H = 0.16;
const HIDDEN_Y = -3;

const xFor = (i: number) => (i - 3.5) * STEP_W;
const heightFor = (i: number) => STEP_RISE * (i + 1);

/** Colours: the first five steps grey, then wins (orange), building on it (yellow) and anchoring (teal). */
const COLOURS = [
  palette.slate,
  palette.slate,
  palette.slate,
  palette.slate,
  palette.slate,
  palette.orange,
  palette.yellow,
  palette.teal,
];

/** Where the short-term wins sit on step six, around the team: [x offset, z]. */
const WINS: [number, number][] = [
  [-0.3, -0.75],
  [0.3, -0.75],
  [0.3, 0.75],
];

function standOn(i: number): Vec3 {
  return [xFor(i), heightFor(i) + PERSON[1] / 2 + 0.02, 0];
}

/** Which step the team stand on in each shot. */
function teamStep(stepId: string | null): number {
  switch (stepId) {
    case 'short-term-wins':
      return 5;
    case 'dont-declare-victory-too-soon':
      return 6;
    case 'make-it-how-we-do-things':
      return 7;
    default:
      return 4;
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shown = stepId !== null;
  const anchored = stepId === 'make-it-how-we-do-things';
  const slipping = stepId === 'dont-declare-victory-too-soon';
  const winsShown = stepId === 'short-term-wins' || slipping || anchored;
  const team = shown ? standOn(teamStep(stepId)) : ([-5.2, PERSON[1] / 2, 0] as Vec3);
  const lift = anchored ? BASE_H : 0;

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The base that grows under the staircase once the change is anchored */}
      <Block
        position={[0, anchored ? BASE_H / 2 : HIDDEN_Y, 0]}
        size={[STEP_W * 8 + 0.6, BASE_H, DEPTH + 0.6]}
        color={palette.teal}
        highlighted={anchored && highlight.has('culture')}
        reducedMotion={reducedMotion}
      />

      {/* The eight steps */}
      {COLOURS.map((color, i) => {
        const h = heightFor(i);
        return (
          <Block
            key={`step-${i}`}
            position={[xFor(i), shown ? lift + h / 2 : HIDDEN_Y, 0]}
            size={[STEP_W, h, DEPTH]}
            color={color}
            highlighted={shown && (highlight.has('stairs') || (anchored && i === 7))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The launch flag on step five */}
      <Block
        position={[xFor(4) + 0.35, shown ? lift + heightFor(4) + 0.6 : HIDDEN_Y, -0.7]}
        size={[0.12, 1.2, 0.12]}
        color={palette.violet}
        highlighted={shown && highlight.has('launch')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[xFor(4) + 0.6, shown ? lift + heightFor(4) + 1 : HIDDEN_Y, -0.7]}
        size={[0.5, 0.35, 0.06]}
        color={palette.violet}
        highlighted={shown && highlight.has('launch')}
        reducedMotion={reducedMotion}
      />

      {/* Short-term wins on step six */}
      {WINS.map(([dx, z]) => (
        <Block
          key={`win-${dx}-${z}`}
          position={[xFor(5) + dx, winsShown ? lift + heightFor(5) + 0.15 : HIDDEN_Y, z]}
          size={[0.28, 0.28, 0.28]}
          color={palette.orange}
          highlighted={stepId === 'short-term-wins' && highlight.has('wins')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The team */}
      <Block
        position={[team[0], team[1] + lift, team[2]]}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('wins') || highlight.has('culture')}
        reducedMotion={reducedMotion}
      />

      {/* What happens if victory is declared too soon: a see-through copy slides back down */}
      <Block
        position={slipping ? [xFor(1), heightFor(1) + PERSON[1] / 2 + 0.02, 0.6] : [xFor(6), HIDDEN_Y, 0.6]}
        size={PERSON}
        color={palette.slate}
        opacity={0.35}
        highlighted={slipping && highlight.has('slip')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
