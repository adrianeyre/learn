import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './cors.meta';

/**
 * HTTP & curl · CORS — a browser (left) with two pages on two lanes: the café's website (teal, z = -0.7) and
 * Priya's new page (orange, z = 0.7). A gate on each lane inside the browser is the same-origin policy. The café's
 * API (violet) stands on the right. Answers are violet boxes; a yellow stamp on top is Access-Control-Allow-Origin.
 * A stamped answer drops its lane's gate and travels on to the page; an unstamped one waits at the gate. A small
 * white box is a preflight, and a pink block on the website's request is a cookie.
 */

const HIDDEN = -1.5;
const SCREEN_X = -4.6;
const GATE_X = -2.6;
const API_X = 4.5;
const WEB_Z = -0.7;
const PRIYA_Z = 0.7;

type Lane = 'web' | 'priya';

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const gatesShown = step !== '' && step !== 'origins';

  // Which lanes get an answer stamped with Access-Control-Allow-Origin, and so an open gate.
  const stamped: Record<Lane, boolean> = {
    web: ['cors-headers', 'preflight', 'credentials', 'fix-blocked-request'].includes(step),
    priya: step === 'fix-blocked-request',
  };
  // Which lanes show an answer coming back.
  const answering: Record<Lane, boolean> = {
    web: ['same-origin-policy', 'cors-headers', 'credentials', 'fix-blocked-request'].includes(step),
    priya: ['same-origin-policy', 'cors-headers', 'fix-blocked-request'].includes(step),
  };

  // Where an answer sits: at the page if allowed, held just outside the gate if not.
  const answerX = (lane: Lane) => (stamped[lane] ? SCREEN_X + 1.1 : GATE_X + 0.7);

  // Preflights: out at the API while asking, back at the gate with the reply.
  const preflightX: Record<Lane, number | null> = {
    web: step === 'simple-or-preflight' ? 1.5 : step === 'preflight' ? GATE_X + 0.6 : null,
    priya: step === 'preflight' ? GATE_X + 0.6 : null,
  };
  // The website's real request: waiting in the browser, then sent once the preflight says yes.
  const requestX =
    step === 'simple-or-preflight' ? SCREEN_X + 1.1 : step === 'preflight' ? 3 : step === 'credentials' ? 0 : null;
  const showCookie = step === 'credentials';

  const lanes: { id: Lane; z: number; color: string }[] = [
    { id: 'web', z: WEB_Z, color: palette.teal },
    { id: 'priya', z: PRIYA_Z, color: palette.orange },
  ];

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The browser: a base with two pages standing on it */}
      <Block position={[-4, 0.1, 0]} size={[3.2, 0.2, 2.8]} color={palette.slate} reducedMotion={reducedMotion} />
      {lanes.map((lane) => (
        <Block
          key={`screen-${lane.id}`}
          position={[SCREEN_X, 0.75, lane.z]}
          size={[0.15, 1.1, 1.1]}
          color={lane.color}
          highlighted={highlight.has(lane.id === 'web' ? 'website' : 'priya')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The café's API */}
      <Block
        position={[API_X, 1, 0]}
        size={[1.3, 2, 2.2]}
        color={palette.violet}
        highlighted={highlight.has('api')}
        reducedMotion={reducedMotion}
      />

      {lanes.map((lane) => (
        <group key={`lane-${lane.id}`}>
          {/* The lane from the browser to the API */}
          <Block position={[0.6, 0.02, lane.z]} size={[7.6, 0.04, 0.5]} color="#ffffff" reducedMotion={reducedMotion} />

          {/* The same-origin policy's gate: down (hidden) when the answer is stamped */}
          <Block
            position={[GATE_X, gatesShown && !stamped[lane.id] ? 0.55 : HIDDEN, lane.z]}
            size={[0.15, 1.1, 0.9]}
            color={palette.pink}
            highlighted={highlight.has('gates')}
            reducedMotion={reducedMotion}
          />

          {/* The answer, and its Access-Control-Allow-Origin stamp */}
          <Block
            position={[answerX(lane.id), answering[lane.id] ? 0.3 : HIDDEN, lane.z]}
            size={[0.6, 0.45, 0.5]}
            color={palette.violet}
            highlighted={lane.id === 'priya' && highlight.has('priya-answer')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[answerX(lane.id), answering[lane.id] && stamped[lane.id] ? 0.58 : HIDDEN, lane.z]}
            size={[0.5, 0.1, 0.4]}
            color={palette.yellow}
            highlighted={highlight.has('stamp')}
            reducedMotion={reducedMotion}
          />

          {/* The preflight, and its stamp when it comes back with a yes */}
          <Block
            position={[preflightX[lane.id] ?? 0, preflightX[lane.id] === null ? HIDDEN : 0.18, lane.z]}
            size={[0.35, 0.3, 0.35]}
            color="#ffffff"
            highlighted={highlight.has('preflight')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[preflightX[lane.id] ?? 0, step === 'preflight' && lane.id === 'web' ? 0.39 : HIDDEN, lane.z]}
            size={[0.3, 0.08, 0.3]}
            color={palette.yellow}
            highlighted={highlight.has('stamp')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* The website's real request (an order with a JSON body) and, when sent with credentials, its cookie */}
      <Block
        position={[requestX ?? 0, requestX === null ? HIDDEN : 0.25, WEB_Z]}
        size={[0.5, 0.4, 0.45]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[requestX ?? 0, showCookie ? 0.55 : HIDDEN, WEB_Z]}
        size={[0.25, 0.2, 0.25]}
        color={palette.pink}
        highlighted={highlight.has('cookie')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
