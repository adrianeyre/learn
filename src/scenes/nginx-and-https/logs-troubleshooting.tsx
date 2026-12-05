import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './logs-troubleshooting.meta';

/**
 * Nginx & HTTPS · Logs & Troubleshooting — your laptop (slate, left), Nginx (a teal platform) and two copies of the
 * app (pink, right). Behind Nginx: the access log (white slabs, with yellow bands once the timed format is on) and
 * the error log (red slabs). In front of Nginx: its config (a white slab), with a red block for a typo. Gateway
 * errors: a big orange upload stopped at Nginx (413), a red block on the lane to the app (502) and an orange block
 * on the app (504). The routine: six teal markers from the laptop to the app.
 */

const HIDDEN = -1.5;
const LAPTOP_X = -5.5;
const NGINX_X = -1;
const LOG_Z = -2;
const CAFE_X = 3.6;
const CAFE_ZS = [0.4, 1.6] as const;
const ERROR_RED = '#e5484d';
const ACCESS_YS = [0.08, 0.24, 0.4, 0.56] as const;
const CHECK_XS = [-4.6, -2.6, -1.6, -0.6, 1.6, 3.6] as const;

const ORDER = ['access-and-error-logs', 'log-format', 'nginx-t-errors', 'gateway-errors', 'site-is-down'];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const index = ORDER.indexOf(step);
  const logsShown = index >= 0;
  const timed = index >= 1;
  const typo = step === 'nginx-t-errors';
  const gateway = step === 'gateway-errors';
  const routine = step === 'site-is-down';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Your laptop, and its lane to Nginx */}
      <Block
        position={[LAPTOP_X, 0.4, 0]}
        size={[1.2, 0.8, 1.1]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      <Block position={[-3.6, 0.02, 0]} size={[3.2, 0.04, 0.5]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* Nginx, and its config in front of it */}
      <Block
        position={[NGINX_X, 0.1, 0]}
        size={[2.8, 0.2, 2.4]}
        color={palette.teal}
        highlighted={highlight.has('nginx')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-2.5, 0.08, 1.8]}
        size={[1.4, 0.16, 0.9]}
        color="#ffffff"
        highlighted={highlight.has('config')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-2.5, typo ? 0.32 : HIDDEN, 1.8]}
        size={[0.3, 0.3, 0.3]}
        color={ERROR_RED}
        highlighted={highlight.has('typo')}
        reducedMotion={reducedMotion}
      />

      {/* The access log: one slab per request, a yellow band each once the timed format is on */}
      {ACCESS_YS.map((y) => (
        <group key={`access-${y}`}>
          <Block
            position={[NGINX_X - 0.6, logsShown ? y : HIDDEN, LOG_Z]}
            size={[1, 0.12, 0.8]}
            color="#ffffff"
            highlighted={highlight.has('access-log')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[NGINX_X - 0.6, timed ? y : HIDDEN, LOG_Z + 0.45]}
            size={[1, 0.1, 0.1]}
            color={palette.yellow}
            highlighted={highlight.has('timed')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}
      {/* The error log */}
      {[0.08, 0.24].map((y) => (
        <Block
          key={`error-${y}`}
          position={[NGINX_X + 0.8, logsShown ? y : HIDDEN, LOG_Z]}
          size={[1, 0.12, 0.8]}
          color={ERROR_RED}
          highlighted={highlight.has('error-log')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The lane to the app, and two copies of the app */}
      <Block position={[1.6, 0.02, 1]} size={[2.6, 0.04, 0.4]} color="#ffffff" reducedMotion={reducedMotion} />
      {CAFE_ZS.map((z) => (
        <Block
          key={`cafe-${z}`}
          position={[CAFE_X, 0.7, z]}
          size={[0.9, 1.4, 0.9]}
          color={palette.pink}
          highlighted={highlight.has('cafe')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Gateway errors: 413 at Nginx, 502 on the way to the app, 504 at the app */}
      <Block
        position={[NGINX_X - 1.9, gateway ? 0.4 : HIDDEN, 0]}
        size={[0.7, 0.7, 0.7]}
        color={palette.orange}
        highlighted={highlight.has('big-upload')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.6, gateway ? 0.25 : HIDDEN, 1]}
        size={[0.4, 0.4, 0.4]}
        color={ERROR_RED}
        highlighted={highlight.has('refused')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[CAFE_X, gateway ? 1.6 : HIDDEN, CAFE_ZS[0]]}
        size={[0.4, 0.4, 0.4]}
        color={palette.orange}
        highlighted={highlight.has('slow')}
        reducedMotion={reducedMotion}
      />

      {/* The routine: six checks, from the outside in */}
      {CHECK_XS.map((x) => (
        <Block
          key={`check-${x}`}
          position={[x, routine ? 0.2 : HIDDEN, 2.8]}
          size={[0.35, 0.35, 0.35]}
          color={palette.teal}
          highlighted={highlight.has('checks')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
