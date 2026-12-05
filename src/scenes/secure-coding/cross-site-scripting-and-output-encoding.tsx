import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './cross-site-scripting-and-output-encoding.meta';

/**
 * Secure Coding · Cross-Site Scripting & Output Encoding — a note's journey to the kitchen screen. A customer on the
 * left sends an order through the café's API to the kitchen screen on the right. A spiky pink note (a script) lands
 * on the screen as it is and comes alive: a forged request flies back to the API and a token slips away. Then an
 * orange encoder flattens every note into a teal line of text, a test robot checks it, the encoder grows into a
 * template frame around the whole screen, and a violet CSP shield rises in front of it.
 */

const ORDER = [
  'text-or-code',
  'exploit-stored-xss',
  'what-a-script-can-do',
  'output-encoding',
  'test-then-fix',
  'replay-the-attack',
  'autoescaping-templates',
  'content-security-policy',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -3;
const SCREEN_X = 3.5;
const SCREEN_Z = -1;
const FRONT = SCREEN_Z + 0.14;
// Rows of text on the screen: order 4, then order 5 and its note, then order 6's note.
const ROWS: readonly { id: string; y: number; width: number }[] = [
  { id: 'row-4', y: 2.45, width: 2.6 },
  { id: 'row-4-note', y: 2.15, width: 2.2 },
  { id: 'row-5', y: 1.7, width: 1.4 },
];
const NOTE_5_Y = 1.4;
const NOTE_6_Y = 0.85;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const planted = reached(stepId, 'exploit-stored-xss');
  const alive = stepId === 'what-a-script-can-do';
  const encoded = reached(stepId, 'output-encoding');
  const tested = reached(stepId, 'test-then-fix');
  const replayed = reached(stepId, 'replay-the-attack');
  const templated = reached(stepId, 'autoescaping-templates');
  const shielded = stepId === 'content-security-policy';

  // The note on order 5: hidden, then spiky (a running script), then flat (encoded text).
  const spiky: Vec3 = planted && !encoded ? [SCREEN_X - 0.4, NOTE_5_Y, FRONT + 0.3] : [SCREEN_X, HIDDEN_Y, FRONT];
  const flat: Vec3 = encoded ? [SCREEN_X - 0.1, NOTE_5_Y, FRONT] : [SCREEN_X, HIDDEN_Y, FRONT];
  const encoderY = (y: number) => (encoded && !templated ? y : y - 3.5);
  const frame = (y: number) => (templated ? y : y - 4);

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The path an order takes, from the customer through the API to the kitchen screen */}
      <Block position={[-1.2, 0.02, 0.6]} size={[9, 0.04, 0.7]} color={palette.floor} reducedMotion={reducedMotion} />

      {/* The customer */}
      <Block
        position={[-5.2, 0.5, 0.6]}
        size={[0.6, 1, 0.45]}
        color={palette.yellow}
        highlighted={highlight.has('customer')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-5.2, 1.25, 0.6]}
        size={[0.42, 0.42, 0.42]}
        color={palette.yellow}
        highlighted={highlight.has('customer')}
        reducedMotion={reducedMotion}
      />

      {/* The café's API, and the order store beside it */}
      <Block
        position={[-1.5, 0.8, 0.4]}
        size={[1.6, 1.6, 2]}
        color={palette.violet}
        highlighted={highlight.has('api')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.5, 0.45, -1.8]}
        size={[1, 0.9, 1]}
        color={palette.slate}
        highlighted={highlight.has('store')}
        reducedMotion={reducedMotion}
      />

      {/* The kitchen screen, facing the camera, on a stand */}
      <Block
        position={[SCREEN_X, 0.15, SCREEN_Z]}
        size={[0.5, 0.3, 0.5]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SCREEN_X, 1.7, SCREEN_Z]}
        size={[3.6, 2.6, 0.2]}
        color={palette.slate}
        highlighted={highlight.has('screen')}
        reducedMotion={reducedMotion}
      />
      {ROWS.map((row) => (
        <Block
          key={row.id}
          position={[SCREEN_X - (2.8 - row.width) / 2, row.y, FRONT]}
          size={[row.width, 0.16, 0.06]}
          color={palette.teal}
          highlighted={highlight.has(row.id) || (row.id === 'row-4-note' && highlight.has('row-4'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Order 5's note: a spiky script sticking out of the screen, or a flat line of text */}
      <Block
        position={spiky}
        size={[0.9, 0.5, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('note')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[spiky[0] + 0.35, spiky[1] + 0.3, spiky[2] + 0.2]}
        size={[0.25, 0.25, 0.25]}
        color={palette.pink}
        highlighted={highlight.has('note')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={flat}
        size={[2.6, 0.16, 0.06]}
        color={palette.teal}
        highlighted={highlight.has('note')}
        reducedMotion={reducedMotion}
      />

      {/* Order 6's note, the <img> attack, after the replay: flat text too */}
      <Block
        position={replayed ? [SCREEN_X - 0.3, NOTE_6_Y, FRONT] : [SCREEN_X, HIDDEN_Y, FRONT]}
        size={[2.2, 0.16, 0.06]}
        color={palette.teal}
        highlighted={highlight.has('note-2')}
        reducedMotion={reducedMotion}
      />

      {/* What the live script does: a forged request back into the API, and a token slipping away */}
      <Block
        position={alive ? [0, 0.6, 0.6] : [SCREEN_X, HIDDEN_Y, 0.6]}
        size={[0.4, 0.3, 0.3]}
        color={palette.pink}
        highlighted={highlight.has('forged-request')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={alive ? [-6.5, 0.25, -1.8] : [SCREEN_X, HIDDEN_Y, -1.8]}
        size={[0.45, 0.18, 0.25]}
        color={palette.yellow}
        highlighted={highlight.has('stolen-token')}
        reducedMotion={reducedMotion}
      />

      {/* The encoder: an orange gateway between the API and the screen */}
      <Block
        position={[1.2, encoderY(0.7), -0.1]}
        size={[0.3, 1.4, 0.2]}
        color={palette.orange}
        highlighted={highlight.has('encoder')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.2, encoderY(0.7), 1.3]}
        size={[0.3, 1.4, 0.2]}
        color={palette.orange}
        highlighted={highlight.has('encoder')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.2, encoderY(1.5), 0.6]}
        size={[0.3, 0.25, 1.6]}
        color={palette.orange}
        highlighted={highlight.has('encoder')}
        reducedMotion={reducedMotion}
      />

      {/* The test robot beside the encoder */}
      <Block
        position={tested ? [1.2, 0.35, 2.2] : [1.2, HIDDEN_Y, 2.2]}
        size={[0.45, 0.7, 0.35]}
        color={palette.yellow}
        highlighted={highlight.has('robot')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={tested ? [1.2, 0.9, 2.2] : [1.2, HIDDEN_Y, 2.2]}
        size={[0.32, 0.32, 0.32]}
        color={palette.yellow}
        highlighted={highlight.has('robot')}
        reducedMotion={reducedMotion}
      />

      {/* The template: an orange frame around the whole screen */}
      <Block
        position={[SCREEN_X, frame(3.1), FRONT + 0.05]}
        size={[3.9, 0.16, 0.12]}
        color={palette.orange}
        highlighted={highlight.has('template')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SCREEN_X, frame(0.3), FRONT + 0.05]}
        size={[3.9, 0.16, 0.12]}
        color={palette.orange}
        highlighted={highlight.has('template')}
        reducedMotion={reducedMotion}
      />
      {[SCREEN_X - 1.9, SCREEN_X + 1.9].map((x) => (
        <Block
          key={`frame-${x}`}
          position={[x, frame(1.7), FRONT + 0.05]}
          size={[0.16, 2.9, 0.12]}
          color={palette.orange}
          highlighted={highlight.has('template')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Content Security Policy: a see-through shield in front of the screen */}
      <Block
        position={shielded ? [SCREEN_X, 1.7, 0.3] : [SCREEN_X, HIDDEN_Y - 1, 0.3]}
        size={[4.2, 3, 0.08]}
        color={palette.violet}
        opacity={0.35}
        highlighted={highlight.has('csp')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
