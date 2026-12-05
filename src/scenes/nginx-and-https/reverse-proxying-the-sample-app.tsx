import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './reverse-proxying-the-sample-app.meta';

/**
 * Nginx & HTTPS · Reverse-Proxying the Sample App — your laptop (slate, left) sends requests along a lane to Nginx
 * (a teal platform with an orange worker). Behind Nginx, the café's web pages (white slabs, back) and a lane to the
 * café's app, cafe-1 (pink, front); cafe-2 (pale pink) stands beside it, unused until Lesson 7. A request is a white
 * box: yellow tags on it are the forwarded headers, and a violet piece is the /cafe/ prefix that a trailing slash in
 * proxy_pass swaps away. Three orange blocks count the 3-second read timeout, and a red box is the 504.
 */

const HIDDEN = -1.5;
const LAPTOP_X = -5.5;
const NGINX_X = -1.3;
const RIGHT_X = 3.6;
const PAGES_Z = -1.3;
const APP_Z = 1;
const CAFE2_Z = 2.3;
const ERROR_RED = '#e5484d';
const PALE_PINK = '#ffc2d4';
const HEADER_XS = [1.35, 1.6, 1.85, 2.1] as const;
const CLOCK_XS = [0.4, 0.75, 1.1] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const headersShown = step === 'forwarded-headers';
  const timingOut = step === 'timeouts';

  // The request on its way to cafe-1 (x position), or null to hide it.
  const requestX: number | null =
    step === 'proxy-pass' || step === 'forwarded-headers'
      ? 1.7
      : step === 'trailing-slash'
        ? 2.3
        : timingOut
          ? RIGHT_X - 0.8
          : null;
  // The request is shorter once /cafe/ has been swapped away.
  const requestLength = step === 'trailing-slash' ? 0.3 : 0.6;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Your laptop and its lane to Nginx */}
      <Block
        position={[LAPTOP_X, 0.4, 0]}
        size={[1.2, 0.8, 1.1]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      <Block position={[-3.7, 0.02, 0]} size={[3, 0.04, 0.5]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* Nginx and a worker */}
      <Block
        position={[NGINX_X, 0.1, 0]}
        size={[2.2, 0.2, 2.6]}
        color={palette.teal}
        highlighted={highlight.has('nginx')}
        reducedMotion={reducedMotion}
      />
      <Block position={[NGINX_X, 0.5, 0]} size={[0.6, 0.6, 0.6]} color={palette.orange} reducedMotion={reducedMotion} />

      {/* Lanes: to the pages, and to the app */}
      <Block position={[1.2, 0.02, PAGES_Z]} size={[2.8, 0.04, 0.4]} color="#ffffff" reducedMotion={reducedMotion} />
      <Block position={[1.2, 0.02, APP_Z]} size={[2.8, 0.04, 0.4]} color="#ffffff" reducedMotion={reducedMotion} />

      {/* The café's web pages, from Lesson 2 */}
      {[0.08, 0.26, 0.44].map((y) => (
        <Block
          key={`page-${y}`}
          position={[RIGHT_X, y, PAGES_Z]}
          size={[1, 0.14, 1.2]}
          color="#ffffff"
          highlighted={highlight.has('pages')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The café's app: cafe-1, and cafe-2 waiting for Lesson 7 */}
      <Block
        position={[RIGHT_X, 0.7, APP_Z]}
        size={[0.9, 1.4, 0.9]}
        color={palette.pink}
        highlighted={highlight.has('cafe1')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[RIGHT_X, 0.7, CAFE2_Z]}
        size={[0.9, 1.4, 0.9]}
        color={PALE_PINK}
        reducedMotion={reducedMotion}
      />
      {/* Still brewing: the app keeps working after the timeout */}
      <Block
        position={[RIGHT_X, timingOut ? 1.55 : HIDDEN, APP_Z]}
        size={[0.4, 0.3, 0.4]}
        color={palette.yellow}
        reducedMotion={reducedMotion}
      />

      {/* The request to cafe-1 */}
      <Block
        position={[requestX ?? 0, requestX === null ? HIDDEN : 0.3, APP_Z]}
        size={[requestLength, 0.3, 0.3]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />

      {/* The forwarded headers: Host, X-Real-IP, X-Forwarded-For, X-Forwarded-Proto */}
      {HEADER_XS.map((x) => (
        <Block
          key={`header-${x}`}
          position={[x, headersShown ? 0.55 : HIDDEN, APP_Z]}
          size={[0.18, 0.18, 0.3]}
          color={palette.yellow}
          highlighted={highlight.has('headers')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The /cafe/ prefix, left behind at Nginx by the trailing slash */}
      <Block
        position={[NGINX_X + 0.7, step === 'trailing-slash' ? 0.4 : HIDDEN, APP_Z - 0.2]}
        size={[0.4, 0.3, 0.3]}
        color={palette.violet}
        highlighted={highlight.has('prefix')}
        reducedMotion={reducedMotion}
      />

      {/* proxy_read_timeout 3s: three blocks for three seconds */}
      {CLOCK_XS.map((x) => (
        <Block
          key={`clock-${x}`}
          position={[x, timingOut ? 0.15 : HIDDEN, 0.2]}
          size={[0.28, 0.28, 0.28]}
          color={palette.orange}
          highlighted={highlight.has('clock')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The 504 on its way back to the laptop */}
      <Block
        position={[LAPTOP_X + 1.3, timingOut ? 0.3 : HIDDEN, 0]}
        size={[0.45, 0.35, 0.4]}
        color={ERROR_RED}
        highlighted={highlight.has('timeout')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
