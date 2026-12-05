import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './cookies-sessions.meta';

/**
 * HTTP & curl · Cookies & Sessions — a laptop running curl (left) with a cookie jar beside it, and the café's API
 * (right) with its session list on a shelf behind it (one row per session: Sam in teal, Ali in pink). A yellow cookie
 * travels between them: towards the laptop with a stack of attribute strips (Set-Cookie), back to the API without
 * them (Cookie), or rests in the jar. A grey side door stands for /healthz, which the cookie's Path keeps it from.
 */

const LAPTOP_X = -4.5;
const API_X = 4.5;
const JAR_X = -3;
const HIDDEN = -1.5;
const STRIP_H = 0.07;

/** The attribute strips, bottom to top: Max-Age, Path, Secure, HttpOnly, SameSite. */
const ATTRIBUTES: { id: string; color: string; safety: boolean }[] = [
  { id: 'max-age', color: palette.orange, safety: false },
  { id: 'path', color: palette.teal, safety: false },
  { id: 'secure', color: palette.violet, safety: true },
  { id: 'httponly', color: palette.pink, safety: true },
  { id: 'samesite', color: palette.slate, safety: true },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';

  // Where the cookie is on each shot: travelling in an answer, in a request, in the jar, or not yet made.
  const inAnswer = step === 'set-cookie' || step === 'cookie-attributes' || step === 'keeping-sessions-safe';
  const inRequest = step === 'cookie-header';
  const inJar = step === 'cookie-jar';
  const signedOut = step === 'path-expiry-sign-out';
  const cookieShown = inAnswer || inRequest || inJar;

  let cookiePosition: Vec3 = [0, HIDDEN, 0];
  if (step === 'set-cookie') cookiePosition = [1, 0.15, 0];
  if (step === 'cookie-attributes' || step === 'keeping-sessions-safe') cookiePosition = [-1, 0.15, 0];
  if (inRequest) cookiePosition = [0, 0.15, 1];
  if (inJar) cookiePosition = [JAR_X, 0.45, 1.2];

  const showStrips = inAnswer;
  const showDoor = signedOut;
  const samRowShown = !signedOut;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The laptop running curl */}
      <Block position={[LAPTOP_X, 0.1, 0]} size={[1.6, 0.2, 1.1]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block position={[LAPTOP_X, 0.75, -0.5]} size={[1.6, 1.1, 0.1]} color="#2a2140" reducedMotion={reducedMotion} />

      {/* curl's cookie jar: a see-through box beside the laptop */}
      <Block
        position={[JAR_X, 0.4, 1.2]}
        size={[0.8, 0.8, 0.8]}
        color="#ffffff"
        opacity={0.45}
        highlighted={highlight.has('jar')}
        reducedMotion={reducedMotion}
      />

      {/* The café's API */}
      <Block position={[API_X, 1, 0]} size={[1.3, 2, 1.3]} color={palette.violet} reducedMotion={reducedMotion} />

      {/* The session list: a shelf behind the API, with a row for Sam and a row for Ali */}
      <Block
        position={[API_X, 1.2, -1.6]}
        size={[2.2, 2.4, 0.4]}
        color="#ffffff"
        highlighted={highlight.has('session-list')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[API_X, samRowShown ? 1.8 : HIDDEN, -1.3]}
        size={[1.8, 0.3, 0.2]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
      <Block position={[API_X, 1.3, -1.3]} size={[1.8, 0.3, 0.2]} color={palette.pink} reducedMotion={reducedMotion} />

      {/* The path between them */}
      <Block position={[0, 0.02, 0.4]} size={[7.4, 0.04, 1.6]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* The /healthz side door, outside Path=/api */}
      <Block
        position={[2.6, showDoor ? 0.6 : HIDDEN, 2.4]}
        size={[0.8, 1.2, 0.3]}
        color={palette.slate}
        highlighted={highlight.has('healthz')}
        reducedMotion={reducedMotion}
      />

      {/* The cookie: name=value */}
      <Block
        position={cookieShown ? cookiePosition : [0, HIDDEN, 0]}
        size={[0.7, 0.25, 0.7]}
        color={palette.yellow}
        highlighted={highlight.has('cookie')}
        reducedMotion={reducedMotion}
      />

      {/* Its attribute strips, only while it travels in Set-Cookie */}
      {ATTRIBUTES.map((attribute, i) => (
        <Block
          key={attribute.id}
          position={[
            cookiePosition[0],
            showStrips ? 0.3 + STRIP_H / 2 + i * (STRIP_H + 0.03) : HIDDEN,
            cookiePosition[2],
          ]}
          size={[0.75, STRIP_H, 0.75]}
          color={attribute.color}
          highlighted={highlight.has('attributes') && (step !== 'keeping-sessions-safe' || attribute.safety)}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
