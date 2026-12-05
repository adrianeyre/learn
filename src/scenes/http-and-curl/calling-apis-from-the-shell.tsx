import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './calling-apis-from-the-shell.meta';

/**
 * HTTP & curl · Calling APIs from the Shell — a laptop running a shell (left) and the café's API (right), with a
 * teal jq funnel on the path near the laptop. A big JSON block goes in and a small value comes out into a shell
 * variable; the menu's items stand in a row and the food ones rise; a script sends a row of requests; exit-code
 * lamps light; the coffee machine is retried with growing waits; and a second laptop stands for HTTPie.
 */

const LAPTOP_X = -4.5;
const API_X = 4.5;
const JQ_X = -2;
const HIDDEN = -1.5;
const FRONT_Z = 1.8;

/** The menu: drinks first, then food (pink). */
const MENU = ['drinks', 'drinks', 'drinks', 'drinks', 'food', 'food', 'food'];

/** Tries on the coffee machine: two 503s, then a 200. */
const TRIES = [palette.pink, palette.pink, palette.teal];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const showJq = step === 'meet-jq';
  const showMenu = step === 'jq-filters';
  const showVariable = step === 'jq-in-the-shell' || step === 'script-a-series';
  const showRequests = step === 'script-a-series';
  const showLamps = step === 'exit-codes';
  const showTries = step === 'retry-with-curl' || step === 'back-off-by-hand';
  const backOff = step === 'back-off-by-hand';
  const showHttpie = step === 'httpie';

  // Retry-After: 1 spaces the tries evenly; back-off doubles each wait (0.8, then 1.6).
  const tryX = backOff ? [-1.8, -0.4, 1.8] : [-1, 0, 1];
  const waits = [
    { x: (-1.8 + -0.4) / 2, width: 0.8 },
    { x: (-0.4 + 1.8) / 2, width: 1.6 },
  ];

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The laptop running a shell */}
      <Block position={[LAPTOP_X, 0.1, 0]} size={[1.6, 0.2, 1.1]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block position={[LAPTOP_X, 0.75, -0.5]} size={[1.6, 1.1, 0.1]} color="#2a2140" reducedMotion={reducedMotion} />

      {/* The café's API and its coffee machine */}
      <Block position={[API_X, 1, 0]} size={[1.3, 2, 1.3]} color={palette.violet} reducedMotion={reducedMotion} />
      <Block
        position={[API_X, 0.45, FRONT_Z]}
        size={[0.8, 0.9, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('coffee-machine')}
        reducedMotion={reducedMotion}
      />

      {/* The path */}
      <Block position={[0, 0.02, 0]} size={[7.4, 0.04, 0.6]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* jq, a funnel: wide on the API side, narrow on the laptop side */}
      <Block
        position={[JQ_X + 0.25, 0.55, 0]}
        size={[0.3, 1.1, 1.1]}
        color={palette.teal}
        highlighted={highlight.has('jq')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[JQ_X - 0.15, 0.55, 0]}
        size={[0.5, 0.4, 0.4]}
        color={palette.teal}
        highlighted={highlight.has('jq')}
        reducedMotion={reducedMotion}
      />

      {/* A big block of JSON going in, a small value coming out */}
      <Block
        position={[0.2, showJq ? 0.5 : HIDDEN, 0]}
        size={[1, 1, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('big-json')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.1, showJq ? 0.2 : HIDDEN, 0]}
        size={[0.3, 0.3, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('small-value')}
        reducedMotion={reducedMotion}
      />

      {/* The menu's items: the food rises through select */}
      {MENU.map((category, i) => (
        <Block
          key={`item-${i}`}
          position={[-1.2 + i * 0.75, showMenu ? (category === 'food' ? 0.75 : 0.25) : HIDDEN, FRONT_Z]}
          size={[0.5, 0.5, 0.5]}
          color={category === 'food' ? palette.pink : palette.violet}
          opacity={category === 'food' ? 1 : 0.5}
          highlighted={highlight.has('food') && category === 'food'}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The shell variable, id, holding the value */}
      <Block
        position={[-3.3, showVariable ? 0.3 : HIDDEN, -1.3]}
        size={[0.7, 0.6, 0.7]}
        color={palette.yellow}
        opacity={0.6}
        highlighted={highlight.has('variable')}
        reducedMotion={reducedMotion}
      />

      {/* A script's series of requests: three POSTs and a PATCH */}
      {[palette.orange, palette.orange, palette.orange, palette.yellow].map((color, i) => (
        <Block
          key={`request-${i}`}
          position={[-0.5 + i * 1.1, showRequests ? 0.25 : HIDDEN, 0]}
          size={[0.6, 0.4, 0.5]}
          color={color}
          highlighted={highlight.has('requests')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Exit-code lamps: green 0 and pink 22 */}
      <Block
        position={[-5.9, showLamps ? 0.3 : HIDDEN, 1]}
        size={[0.4, 0.6, 0.4]}
        color={palette.teal}
        opacity={0.5}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-5.3, showLamps ? 0.3 : HIDDEN, 1]}
        size={[0.4, 0.6, 0.4]}
        color={palette.pink}
        highlighted={highlight.has('lamp-fail')}
        reducedMotion={reducedMotion}
      />

      {/* Tries on the coffee machine, and the waits between them */}
      {TRIES.map((color, i) => (
        <Block
          key={`try-${i}`}
          position={[tryX[i] ?? 0, showTries ? 0.25 : HIDDEN, FRONT_Z]}
          size={[0.5, 0.5, 0.5]}
          color={color}
          highlighted={highlight.has('tries')}
          reducedMotion={reducedMotion}
        />
      ))}
      {waits.map((wait, i) => (
        <Block
          key={`wait-${i}`}
          position={[wait.x, backOff ? 0.08 : HIDDEN, FRONT_Z]}
          size={[wait.width, 0.12, 0.2]}
          color={palette.yellow}
          highlighted={highlight.has('waits')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* HTTPie, a second client */}
      <Block
        position={[-3.2, showHttpie ? 0.08 : HIDDEN, 2]}
        size={[1.1, 0.16, 0.8]}
        color={palette.teal}
        highlighted={highlight.has('httpie')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.2, showHttpie ? 0.5 : HIDDEN, 1.65]}
        size={[1.1, 0.75, 0.08]}
        color={palette.teal}
        highlighted={highlight.has('httpie')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
