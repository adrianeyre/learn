import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './conditions-case.meta';

/**
 * Bash Scripting · Conditions & `case`: a café script's input (an orange block) meets yellow check gates. An if
 * gate splits the path into then and else (ending at a pink exit 1); [[ ]] test kinds sit on the gate; a file name
 * with a space splits at a [ ] gate but stays whole at a [[ ]] gate; && puts gates in a row and || side by side;
 * elif tries three gates and the first that passes glows; case is a row of pattern doors with a catch-all at the end.
 */

const INPUT_X = -4;
const GATE: Vec3 = [0.3, 1.2, 1.4];
const SMALL: Vec3 = [0.4, 0.4, 0.4];

interface GateProps {
  position: Vec3;
  color?: string;
  highlighted?: boolean;
  size?: Vec3;
  reducedMotion: boolean;
}

function Gate({ position, color = palette.yellow, highlighted = false, size = GATE, reducedMotion }: GateProps) {
  return (
    <Block
      position={[position[0], size[1] / 2, position[2]]}
      size={size}
      color={color}
      highlighted={highlighted}
      reducedMotion={reducedMotion}
    />
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const input = (z = 0, color: string = palette.orange) => (
    <Block position={[INPUT_X, 0.25, z]} size={[0.5, 0.5, 0.5]} color={color} reducedMotion={reducedMotion} />
  );

  return (
    <>
      <Lights />
      <Floor />

      {/* Before any check: the input on its own */}
      {stepId === null ? input() : null}

      {/* if / else: one gate, a teal then path and a grey else path ending at exit 1 */}
      {stepId === 'if-then-else' || stepId === 'double-bracket-tests' ? (
        <>
          {input()}
          <Gate position={[-1.5, 0, 0]} highlighted={highlight.has('gate')} reducedMotion={reducedMotion} />
          <Block position={[1, 0.05, -0.5]} size={[4, 0.1, 0.6]} color={palette.teal} reducedMotion={reducedMotion} />
          <Block position={[0, 0.05, 1]} size={[2, 0.1, 0.6]} color={palette.slate} reducedMotion={reducedMotion} />
          <Block
            position={[1.5, 0.2, 1]}
            size={SMALL}
            color={palette.pink}
            highlighted={highlight.has('stop')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* The three kinds of [[ ]] test, on top of the gate */}
      {stepId === 'double-bracket-tests'
        ? [palette.teal, palette.violet, palette.orange].map((color, i) => (
            <Block
              key={color}
              position={[-1.5, 1.45, -0.45 + i * 0.45]}
              size={[0.3, 0.3, 0.3]}
              color={color}
              highlighted={highlight.has('tests')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* [ ] splits the file name at its space; [[ ]] keeps it whole */}
      {stepId === 'safer-than-single-brackets' ? (
        <>
          <Gate position={[0, 0, -1.2]} color={palette.slate} size={[0.3, 1.2, 1]} reducedMotion={reducedMotion} />
          {[-1.6, -0.9].map((x) => (
            <Block
              key={x}
              position={[x, 0.2, -1.2]}
              size={[0.5, 0.4, 0.4]}
              color={palette.pink}
              highlighted={highlight.has('split')}
              reducedMotion={reducedMotion}
            />
          ))}
          <Gate position={[0, 0, 1.2]} size={[0.3, 1.2, 1]} reducedMotion={reducedMotion} />
          <Block
            position={[1.4, 0.2, 1.2]}
            size={[1.1, 0.4, 0.4]}
            color={palette.orange}
            highlighted={highlight.has('whole')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* && puts gates one after the other; || puts them side by side */}
      {stepId === 'and-or' ? (
        <>
          {input(-1.2)}
          {[-1.5, 0.5].map((x) => (
            <Gate
              key={`and-${x}`}
              position={[x, 0, -1.2]}
              size={[0.3, 1.2, 1]}
              highlighted={highlight.has('and')}
              reducedMotion={reducedMotion}
            />
          ))}
          {input(1.6)}
          {[0.9, 2.3].map((z) => (
            <Gate
              key={`or-${z}`}
              position={[-0.5, 0, z]}
              size={[0.3, 1.2, 1.1]}
              highlighted={highlight.has('or')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}

      {/* elif: three gates tried in turn; the first that passes glows and sends the day out to its lane */}
      {stepId === 'elif-and-else' ? (
        <>
          {input()}
          {[-2, 0, 2].map((x, i) => (
            <Gate
              key={`elif-${x}`}
              position={[x, 0, 0]}
              color={i === 2 ? palette.slate : palette.yellow}
              highlighted={i === 0 && highlight.has('first-match')}
              reducedMotion={reducedMotion}
            />
          ))}
          {[-2, 0, 2].map((x, i) => (
            <Block
              key={`lane-${x}`}
              position={[x, 0.05, 1.5]}
              size={[0.6, 0.1, 1.4]}
              color={i === 0 ? palette.teal : palette.slate}
              opacity={i === 0 ? 1 : 0.35}
              reducedMotion={reducedMotion}
            />
          ))}
          <Block
            position={[-2, 0.25, 1.9]}
            size={[0.5, 0.5, 0.5]}
            color={palette.orange}
            highlighted={highlight.has('first-match')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* case: a row of pattern doors with the * catch-all at the end; scones goes through scone* */}
      {stepId === 'case-patterns' ? (
        <>
          {input()}
          {[-2.4, -1.2, 0, 1.2, 2.4].map((x, i) => (
            <Gate
              key={`door-${x}`}
              position={[x, 0, -0.4]}
              color={i === 4 ? palette.pink : palette.violet}
              size={[0.8, 1.4, 0.2]}
              highlighted={(i === 2 && highlight.has('match')) || (i === 4 && highlight.has('catch-all'))}
              reducedMotion={reducedMotion}
            />
          ))}
          <Block
            position={[0, 0.25, -1.2]}
            size={[0.5, 0.5, 0.5]}
            color={palette.orange}
            highlighted={highlight.has('match')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
