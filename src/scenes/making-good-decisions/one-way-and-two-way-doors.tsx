import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './one-way-and-two-way-doors.meta';

/**
 * Making Good Decisions · One-Way and Two-Way Doors — two door frames side by side: a teal two-way door (left) you
 * can walk through and back, and an orange one-way door (right) with a wall behind it. Decisions are placed in front
 * of each, you walk through the two-way door, checks and a deadline appear at the one-way door, and finally Alex
 * takes over the two-way door while you keep the one-way one.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const HIDDEN_Y = -1;
const TWO_X = -2;
const ONE_X = 2;
const DOOR_H = 2.4;

/** A door frame: two posts and a lintel, centred on x. */
function Frame({
  x,
  color,
  highlighted,
  reducedMotion,
}: {
  x: number;
  color: string;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  return (
    <>
      <Block
        position={[x - 0.75, DOOR_H / 2, 0]}
        size={[0.2, DOOR_H, 0.3]}
        color={color}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[x + 0.75, DOOR_H / 2, 0]}
        size={[0.2, DOOR_H, 0.3]}
        color={color}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[x, DOOR_H + 0.1, 0]}
        size={[1.7, 0.2, 0.3]}
        color={color}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

function yourPosition(stepId: string | null): Vec3 {
  const y = PERSON[1] / 2;
  switch (stepId) {
    case 'walk-through-two-way-doors':
      return [TWO_X, y, -1.2];
    case 'one-way-doors-without-stalling':
    case 'close-to-the-work':
      return [ONE_X, y, 1.4];
    default:
      return [0, y, 2.2];
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const decisions = stepId !== null && stepId !== 'two-kinds-of-door';
  const checks = stepId === 'one-way-doors-without-stalling' || stepId === 'close-to-the-work';
  const alexHere = stepId === 'close-to-the-work';

  return (
    <>
      <Lights />
      <Floor size={14} />

      <Frame x={TWO_X} color={palette.teal} highlighted={highlight.has('two-way')} reducedMotion={reducedMotion} />
      <Frame x={ONE_X} color={palette.orange} highlighted={highlight.has('one-way')} reducedMotion={reducedMotion} />

      {/* The two-way door has a path on both sides; the one-way door has a wall behind it */}
      <Block
        position={[TWO_X, 0.03, -0.2]}
        size={[1.3, 0.06, 3.6]}
        color={palette.teal}
        opacity={0.5}
        highlighted={highlight.has('two-way')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ONE_X, 1.2, -1.4]}
        size={[2.2, 2.4, 0.3]}
        color={palette.slate}
        highlighted={highlight.has('one-way')}
        reducedMotion={reducedMotion}
      />

      {/* Decisions in front of each door */}
      <Block
        position={[TWO_X + 0.9, decisions ? 0.3 : HIDDEN_Y, 1.2]}
        size={[0.5, 0.5, 0.5]}
        color={palette.violet}
        highlighted={decisions && highlight.has('campaign')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ONE_X - 0.9, decisions ? 0.4 : HIDDEN_Y, 1.2]}
        size={[0.7, 0.7, 0.7]}
        color={palette.violet}
        highlighted={decisions && highlight.has('contract')}
        reducedMotion={reducedMotion}
      />

      {/* Checks and a deadline beside the one-way door */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`check-${i}`}
          position={[ONE_X + 1.3, checks ? 0.15 + i * 0.32 : HIDDEN_Y, 0.8]}
          size={[0.3, 0.3, 0.3]}
          color={palette.yellow}
          highlighted={checks && highlight.has('checks')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[ONE_X + 1.9, checks ? 0.6 : HIDDEN_Y, 0.8]}
        size={[0.3, 1.2, 0.3]}
        color={palette.pink}
        highlighted={checks && highlight.has('deadline')}
        reducedMotion={reducedMotion}
      />

      {/* Alex, who takes over the two-way door */}
      <Block
        position={alexHere ? [TWO_X, PERSON[1] / 2, 1.4] : [-5, PERSON[1] / 2, 2.5]}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('alex')}
        reducedMotion={reducedMotion}
      />

      {/* You */}
      <Block
        position={yourPosition(stepId)}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
