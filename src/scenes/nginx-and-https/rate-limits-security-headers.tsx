import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './rate-limits-security-headers.meta';

/**
 * Nginx & HTTPS · Rate Limits & Security Headers — your laptop (slate, left) sends requests (white boxes) to Nginx
 * (a teal platform). The orders zone (a violet tray behind Nginx) holds six slots: one for the rate, five for the
 * burst. Requests that fit go on to the app (pink, right); the rest come back as red 429s. Answers carry three thin
 * security-header slabs on top. A slate nameplate on Nginx is long with the version and short with server_tokens off.
 * A big upload (orange) stops at Nginx's front with a 413; a small one (yellow) reaches the app.
 */

const HIDDEN = -1.5;
const LAPTOP_X = -5.5;
const NGINX_X = -1;
const ZONE_Z = -2;
const CAFE_X = 3.6;
const CAFE_ZS = [0.4, 1.6] as const;
const ANSWER_X = -3.6;
const REFUSED_RED = '#e5484d';
const SLOT_XS = [-2, -1.6, -1.2, -0.8, -0.4, 0] as const;

const ORDER = [
  'limit-req-zone',
  'limit-req-burst',
  'security-headers',
  'add-header-gotcha',
  'server-tokens',
  'body-size',
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const index = ORDER.indexOf(step);
  const burst = step === 'limit-req-burst';
  const headersShown = step === 'security-headers';
  const gotcha = step === 'add-header-gotcha';
  const tokensOff = index >= ORDER.indexOf('server-tokens');
  const uploads = step === 'body-size';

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

      {/* Nginx, its nameplate (long with the version, short with server_tokens off) and the orders zone */}
      <Block
        position={[NGINX_X, 0.1, 0]}
        size={[2.8, 0.2, 2.4]}
        color={palette.teal}
        highlighted={highlight.has('nginx')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[NGINX_X, tokensOff ? HIDDEN : 0.6, 0]}
        size={[1.8, 0.5, 0.2]}
        color={palette.slate}
        highlighted={highlight.has('nameplate')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[NGINX_X, tokensOff ? 0.6 : HIDDEN, 0]}
        size={[0.8, 0.5, 0.2]}
        color={palette.slate}
        highlighted={highlight.has('nameplate')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[NGINX_X, 0.1, ZONE_Z]}
        size={[2.8, 0.2, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('zone')}
        reducedMotion={reducedMotion}
      />
      {/* The zone's six slots: filled with requests during the burst */}
      {SLOT_XS.map((x) => (
        <Block
          key={`slot-${x}`}
          position={[x + 0.3, burst ? 0.35 : HIDDEN, ZONE_Z]}
          size={[0.28, 0.28, 0.28]}
          color="#ffffff"
          highlighted={highlight.has('zone')}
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

      {/* Four refused requests, bounced back towards the laptop as 429s */}
      {[-4.4, -3.9, -3.4, -2.9].map((x) => (
        <Block
          key={`refused-${x}`}
          position={[x, burst ? 0.25 : HIDDEN, 0]}
          size={[0.3, 0.3, 0.3]}
          color={REFUSED_RED}
          highlighted={highlight.has('refused')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* An answer on its way back, with its security-header slabs on top */}
      <Block
        position={[ANSWER_X, headersShown || gotcha ? 0.3 : HIDDEN, 0]}
        size={[0.6, 0.4, 0.5]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />
      {[palette.orange, palette.yellow, palette.violet].map((color, i) => (
        <Block
          key={`header-${color}`}
          position={[ANSWER_X, headersShown ? 0.55 + i * 0.1 : HIDDEN, 0]}
          size={[0.6, 0.08, 0.5]}
          color={color}
          highlighted={highlight.has('headers')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The gotcha: only the location's own header is left */}
      <Block
        position={[ANSWER_X, gotcha ? 0.55 : HIDDEN, 0]}
        size={[0.6, 0.08, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('gotcha')}
        reducedMotion={reducedMotion}
      />

      {/* Uploads: the big one stops at Nginx's front with a 413, the small one reaches the app */}
      <Block
        position={[NGINX_X - 1.9, uploads ? 0.45 : HIDDEN, 1]}
        size={[0.8, 0.8, 0.8]}
        color={palette.orange}
        highlighted={highlight.has('big-upload')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[CAFE_X - 1, uploads ? 0.2 : HIDDEN, 1]}
        size={[0.25, 0.25, 0.25]}
        color={palette.yellow}
        highlighted={highlight.has('small-upload')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
