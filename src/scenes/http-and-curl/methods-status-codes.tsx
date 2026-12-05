import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './methods-status-codes.meta';

/**
 * HTTP & curl · Methods & Status Codes — a laptop running curl (left) sends request tokens along a path to the
 * café's API (right). Seven method tokens line up on the path: the safe ones (GET, HEAD, OPTIONS) go under glass,
 * and a teal mat marks the idempotent ones (those plus PUT and DELETE). Answers land in five trays along the front,
 * one per status code family. For redirects, a signpost (the old address) sends a yellow 3xx answer back, and a
 * 2×2 grid shows 301/308 (permanent) and 302/307 (temporary), with 307 and 308 glowing because they keep the method.
 */

const LAPTOP_X = -4.5;
const API_X = 4.5;
const HIDDEN = -1.5;
const TRAY_Z = 2.6;

/** The five family trays, left to right. */
const TRAYS: { id: string; x: number; color: string }[] = [
  { id: '1xx', x: -3.2, color: palette.slate },
  { id: '2xx', x: -1.6, color: palette.teal },
  { id: '3xx', x: 0, color: palette.yellow },
  { id: '4xx', x: 1.6, color: palette.orange },
  { id: '5xx', x: 3.2, color: palette.pink },
];

/** The seven methods in the order they line up on the path, with whether each carries a body. */
const METHODS = [
  { id: 'get', color: palette.teal, body: false, safe: true, idempotent: true },
  { id: 'head', color: palette.teal, body: false, safe: true, idempotent: true },
  { id: 'options', color: palette.teal, body: false, safe: true, idempotent: true },
  { id: 'put', color: palette.yellow, body: true, safe: false, idempotent: true },
  { id: 'delete', color: palette.pink, body: false, safe: false, idempotent: true },
  { id: 'post', color: palette.violet, body: true, safe: false, idempotent: false },
  { id: 'patch', color: palette.orange, body: true, safe: false, idempotent: false },
] as const;
const METHOD_SPACING = 0.95;
const METHOD_START = -2.85;

const SIGNPOST: Vec3 = [1.2, 0.8, -1.6];

function methodX(i: number): number {
  return METHOD_START + i * METHOD_SPACING;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const showSafe = ['reading-methods', 'changing-methods', 'safe-and-idempotent'].includes(step);
  const showChanging = ['changing-methods', 'safe-and-idempotent'].includes(step);
  const showGlass = step === 'safe-and-idempotent';
  const redirect = step === 'following-redirects' || step === 'four-redirects';
  const showGrid = step === 'four-redirects';
  const singleRequest = step === 'method-on-the-wire' || step === 'status-code-families' || redirect;

  // Which tray the answer lands in: 4xx in the families shot, 3xx for redirects.
  const answerTray = step === 'status-code-families' ? 3 : redirect ? 2 : null;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The laptop running curl: a base and a screen */}
      <Block position={[LAPTOP_X, 0.1, 0]} size={[1.6, 0.2, 1.1]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[LAPTOP_X, 0.75, -0.5]}
        size={[1.6, 1.1, 0.1]}
        color="#2a2140"
        highlighted={highlight.has('laptop')}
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

      {/* The path between them */}
      <Block position={[0, 0.02, 0]} size={[7.4, 0.04, 0.6]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* One request token with its method cap, at the laptop (or at the signpost for redirects) */}
      <Block
        position={singleRequest ? (redirect ? [SIGNPOST[0] - 0.9, 0.3, 0] : [LAPTOP_X + 1.3, 0.3, 0]) : [0, HIDDEN, 0]}
        size={[0.6, 0.35, 0.45]}
        color="#ffffff"
        highlighted={highlight.has('request')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={
          singleRequest ? (redirect ? [SIGNPOST[0] - 0.55, 0.3, 0] : [LAPTOP_X + 1.65, 0.3, 0]) : [0, HIDDEN, 0]
        }
        size={[0.14, 0.38, 0.48]}
        color={palette.violet}
        highlighted={highlight.has('method')}
        reducedMotion={reducedMotion}
      />

      {/* Seven method tokens on the path; three carry a white body slab */}
      {METHODS.map((m, i) => {
        const shown = m.safe ? showSafe : showChanging;
        return (
          <group key={m.id}>
            <Block
              position={[methodX(i), shown ? 0.28 : HIDDEN, 0]}
              size={[0.6, 0.4, 0.45]}
              color={m.color}
              highlighted={
                (m.safe && highlight.has('safe-methods')) ||
                (!m.safe && highlight.has('changing-methods')) ||
                (m.idempotent && highlight.has('idempotent'))
              }
              reducedMotion={reducedMotion}
            />
            <Block
              position={[methodX(i), shown && m.body ? 0.56 : HIDDEN, 0]}
              size={[0.5, 0.12, 0.38]}
              color="#ffffff"
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* Glass over the safe methods, and a teal mat under the idempotent ones */}
      <Block
        position={[methodX(1), showGlass ? 0.45 : 5, 0]}
        size={[2.9, 0.9, 0.8]}
        color="#dff4ff"
        opacity={0.3}
        highlighted={highlight.has('glass')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[methodX(2), showGlass ? 0.05 : HIDDEN, 0]}
        size={[4.8, 0.06, 0.9]}
        color={palette.teal}
        highlighted={highlight.has('idempotent')}
        reducedMotion={reducedMotion}
      />

      {/* The five family trays along the front */}
      {TRAYS.map((tray) => (
        <Block
          key={tray.id}
          position={[tray.x, 0.08, TRAY_Z]}
          size={[1.3, 0.16, 1.1]}
          color={tray.color}
          highlighted={highlight.has('trays')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The answer, landing in a tray */}
      <Block
        position={answerTray === null ? [0, HIDDEN, 0] : [TRAYS[answerTray]?.x ?? 0, 0.32, TRAY_Z]}
        size={[0.5, 0.3, 0.4]}
        color={answerTray === 2 ? palette.yellow : palette.orange}
        highlighted={highlight.has('answer') || highlight.has('redirect')}
        reducedMotion={reducedMotion}
      />

      {/* The old address: a signpost on the path, and the second request going on to the API */}
      <Block
        position={redirect ? SIGNPOST : [SIGNPOST[0], HIDDEN, SIGNPOST[2]]}
        size={[0.2, 1.6, 0.2]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={redirect ? [SIGNPOST[0], 1.4, SIGNPOST[2] + 0.2] : [SIGNPOST[0], HIDDEN, SIGNPOST[2]]}
        size={[1.4, 0.5, 0.1]}
        color={palette.yellow}
        highlighted={highlight.has('signpost')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={redirect ? [API_X - 1.3, 0.3, 0] : [0, HIDDEN, 0]}
        size={[0.6, 0.35, 0.45]}
        color="#ffffff"
        highlighted={highlight.has('redirect')}
        reducedMotion={reducedMotion}
      />

      {/* 301/308 (permanent, back row) and 302/307 (temporary, front row); 307 and 308 keep the method */}
      {[
        { id: '301', x: 2.4, z: -2.4, keeps: false },
        { id: '308', x: 3.3, z: -2.4, keeps: true },
        { id: '302', x: 2.4, z: -1.5, keeps: false },
        { id: '307', x: 3.3, z: -1.5, keeps: true },
      ].map((cell) => (
        <Block
          key={cell.id}
          position={[cell.x, showGrid ? 0.3 : HIDDEN, cell.z]}
          size={[0.75, 0.6, 0.75]}
          color={cell.z < -2 ? palette.violet : palette.yellow}
          highlighted={cell.keeps && highlight.has('grid')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
