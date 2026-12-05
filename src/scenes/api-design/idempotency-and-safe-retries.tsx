import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './idempotency-and-safe-retries.meta';

/**
 * API Design · Idempotency & Safe Retries — a till on the left sends a latte order over a bridge (the Wi-Fi) to
 * the API's counter on the right. The bridge breaks and the answer is lost; a retry makes a second cup; then the
 * order carries a key, the counter keeps a notebook of keys, a test goes from red to green, and a retry with the
 * same key gets the same order back with only one cup made.
 */

const TILL: Vec3 = [-3.6, 0, 0];
const COUNTER: Vec3 = [3.4, 0, 0];
const BRIDGE_X = [-2, -1, 0, 1, 2];

const BRIDGE_BROKEN = new Set(['why-clients-retry']);
const TWO_CUPS = new Set(['a-retry-makes-two-orders', 'a-test-first']);
const KEYED = new Set(['an-idempotency-key', 'a-test-first', 'make-it-pass', 'retry-safely']);
const NOTEBOOK = new Set(['an-idempotency-key', 'make-it-pass', 'retry-safely']);
const CHECKER = new Set(['a-test-first', 'make-it-pass']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const broken = stepId !== null && BRIDGE_BROKEN.has(stepId);
  const twoCups = stepId !== null && TWO_CUPS.has(stepId);
  const keyed = stepId !== null && KEYED.has(stepId);
  const notebook = stepId !== null && NOTEBOOK.has(stepId);
  const checker = stepId !== null && CHECKER.has(stepId);
  const red = stepId === 'a-test-first';
  const replaying = stepId === 'retry-safely';
  const cupShown = stepId !== null;

  // The order: on the till before anything happens, at the counter once sent, and on its way again for a retry.
  const order: Vec3 =
    stepId === null
      ? [TILL[0] + 0.4, 1.0, 0]
      : stepId === 'retry-safely'
        ? [1.6, 0.75, 0.35]
        : [COUNTER[0] - 1.2, 1.0, 0.4];
  // The answer: falls through the gap when the bridge breaks, and heads back to the till when replayed.
  const answer: Vec3 = broken ? [0, -1.2, -0.35] : replaying ? [-1.4, 0.75, -0.35] : [COUNTER[0] - 1.2, -1, -0.35];

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The till */}
      <Block
        position={[TILL[0], 0.5, TILL[2]]}
        size={[1.6, 1, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />
      {/* The API's counter */}
      <Block
        position={[COUNTER[0], 0.35, COUNTER[2]]}
        size={[2.4, 0.7, 2]}
        color={palette.teal}
        highlighted={highlight.has('counter')}
        reducedMotion={reducedMotion}
      />

      {/* The bridge: the café's Wi-Fi. Its middle drops away when the connection fails. */}
      {BRIDGE_X.map((x) => (
        <Block
          key={`bridge-${x}`}
          position={[x, x === 0 && broken ? -0.8 : 0.15, 0]}
          size={[0.9, 0.3, 1.4]}
          color={palette.slate}
          highlighted={highlight.has('bridge')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The order, and its orange key tag once it carries an Idempotency-Key */}
      <Block
        position={order}
        size={[0.5, 0.4, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('order')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[order[0], keyed ? order[1] + 0.35 : -1, order[2]]}
        size={[0.3, 0.2, 0.1]}
        color={palette.orange}
        highlighted={highlight.has('key')}
        reducedMotion={reducedMotion}
      />

      {/* The answer, going back to the till */}
      <Block
        position={answer}
        size={[0.45, 0.35, 0.45]}
        color={palette.pink}
        highlighted={highlight.has('answer')}
        reducedMotion={reducedMotion}
      />

      {/* The lattes the API made: one, or two when a retry made a duplicate */}
      <Block
        position={[COUNTER[0] - 0.2, cupShown ? 1.05 : -1, COUNTER[2] + 0.3]}
        size={[0.4, 0.7, 0.4]}
        color="#fff7ea"
        highlighted={highlight.has('cup-1')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[COUNTER[0] + 0.5, twoCups ? 1.05 : -1, COUNTER[2] + 0.3]}
        size={[0.4, 0.7, 0.4]}
        color="#fff7ea"
        highlighted={highlight.has('cup-2')}
        reducedMotion={reducedMotion}
      />

      {/* The notebook of keys the API has seen */}
      <Block
        position={[COUNTER[0] + 0.4, notebook ? 0.8 : -1, COUNTER[2] - 0.5]}
        size={[0.9, 0.12, 0.7]}
        color="#fff7ea"
        highlighted={highlight.has('notebook')}
        reducedMotion={reducedMotion}
      />

      {/* The test, hovering above the counter, with its light */}
      <Block
        position={[COUNTER[0], checker ? 2.6 : -2, COUNTER[2]]}
        size={[1.4, 0.5, 0.3]}
        color="#2a2140"
        highlighted={highlight.has('checker')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[COUNTER[0], checker ? 3.05 : -2, COUNTER[2]]}
        size={[0.4, 0.4, 0.4]}
        color={red ? '#e5484d' : '#3fbf6f'}
        highlighted={highlight.has('checker')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
