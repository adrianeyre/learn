import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './http-methods-and-status-codes.meta';

/**
 * API Design · HTTP Methods & Status Codes — the café's till on the left sends a request (a yellow token) to the
 * café's API on the right. The answer comes back to one of three trays in front of the till: teal for 2xx, orange
 * for 4xx and pink for 5xx. At the start every answer lands in the 2xx tray, even one with a "not found" note,
 * until one crashes into the 5xx tray. Five method tokens show GET, POST, PUT, PATCH and DELETE, with GET (safe)
 * under glass.
 */

const TILL_X = -4;
const API_X = 4;
/** The three trays in front of the till, left to right: 2xx, 4xx, 5xx. */
const TRAYS: { id: string; x: number; color: string }[] = [
  { id: '2xx', x: -2.6, color: palette.teal },
  { id: '4xx', x: -0.8, color: palette.orange },
  { id: '5xx', x: 1.0, color: palette.pink },
];
const TRAY_Z = 2.2;
const HIDDEN: Vec3 = [0, -1.5, 0];

/** Where the request token is in each shot: at the till, or arrived at the API. */
const SENT = new Set(['every-answer-is-200', 'the-right-codes-for-success', 'the-right-codes-for-failure']);
/** The five methods, in the order they line up on the path; only GET is safe. */
const METHODS = ['get', 'post', 'put', 'patch', 'delete'] as const;
const METHOD_COLORS: Record<(typeof METHODS)[number], string> = {
  get: palette.teal,
  post: palette.violet,
  put: palette.yellow,
  patch: palette.orange,
  delete: palette.pink,
};

function trayPosition(index: number, lift = 0.25): Vec3 {
  return [TRAYS[index]?.x ?? 0, lift, TRAY_Z];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const sent = stepId !== null && SENT.has(stepId);
  const showMethods = stepId === 'methods-say-what-to-do';

  // Which tray the main answer lands in, if any.
  const answerTray =
    stepId === 'every-answer-is-200' || stepId === 'the-right-codes-for-success'
      ? 0
      : stepId === 'the-right-codes-for-failure'
        ? 1
        : null;
  const answerColor = answerTray === 1 ? palette.orange : palette.teal;
  const crash = stepId === 'every-answer-is-200';

  return (
    <>
      <Lights />
      <Floor />

      {/* The café's till: a counter with a screen */}
      <Block position={[TILL_X, 0.45, 0]} size={[1.4, 0.9, 1]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[TILL_X, 1.2, -0.1]}
        size={[1, 0.6, 0.12]}
        color={palette.violet}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />

      {/* The café's API: a tall server */}
      <Block
        position={[API_X, 1, 0]}
        size={[1.3, 2, 1.3]}
        color={palette.violet}
        highlighted={highlight.has('api')}
        reducedMotion={reducedMotion}
      />
      {[0.5, 1, 1.5].map((y) => (
        <Block
          key={`slot-${y}`}
          position={[API_X, y, 0.66]}
          size={[0.9, 0.08, 0.04]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The path between them */}
      <Block position={[0, 0.02, 0]} size={[6.4, 0.04, 0.5]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* The request: a yellow token that travels to the API */}
      <Block
        position={sent ? [API_X - 1, 0.3, 0] : [TILL_X + 1, 0.3, 0]}
        size={[0.5, 0.3, 0.4]}
        color={palette.yellow}
        highlighted={highlight.has('request')}
        reducedMotion={reducedMotion}
      />

      {/* Five methods lining up on the path; GET is safe, so it sits under glass */}
      {METHODS.map((method, i) => (
        <Block
          key={method}
          position={showMethods ? [-2.4 + i * 1.2, 0.3, 0] : [-2.4 + i * 1.2, -1, 0]}
          size={[0.55, 0.45, 0.45]}
          color={METHOD_COLORS[method]}
          highlighted={highlight.has('methods')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={showMethods ? [-2.4, 0.4, 0] : [-2.4, 4.5, 0]}
        size={[0.85, 0.75, 0.75]}
        color="#dff4ff"
        opacity={0.3}
        highlighted={highlight.has('methods')}
        reducedMotion={reducedMotion}
      />

      {/* The three trays: 2xx, 4xx, 5xx */}
      {TRAYS.map((tray, i) => (
        <Block
          key={tray.id}
          position={trayPosition(i, 0.08)}
          size={[1.4, 0.16, 1.2]}
          color={tray.color}
          highlighted={highlight.has('trays')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The answer, landing in a tray */}
      <Block
        position={answerTray === null ? HIDDEN : trayPosition(answerTray)}
        size={[0.5, 0.3, 0.4]}
        color={answerColor}
        highlighted={highlight.has('answer') || highlight.has('two-hundred')}
        reducedMotion={reducedMotion}
      />
      {/* A "not found" note riding on a 200 answer */}
      <Block
        position={crash ? trayPosition(0, 0.48) : HIDDEN}
        size={[0.36, 0.08, 0.28]}
        color={palette.pink}
        highlighted={highlight.has('two-hundred')}
        reducedMotion={reducedMotion}
      />
      {/* The crash: an answer in the 5xx tray */}
      <Block
        position={crash ? trayPosition(2) : HIDDEN}
        size={[0.5, 0.3, 0.4]}
        color={palette.pink}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
