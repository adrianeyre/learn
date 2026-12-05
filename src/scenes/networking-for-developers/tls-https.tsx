import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './tls-https.meta';

/**
 * Networking for Developers · TLS & HTTPS — the toolbox (teal) with its trust store (grey) talks to the proxy
 * (violet), whose certificate (orange) was signed by the café's CA (yellow). The handshake sends hellos and a copy
 * of the certificate across, a warning (pink) rises while the CA isn't trusted, and a copy of the CA in the trust
 * store lets the see-through teal tunnel carry the request.
 */

const STEPS = [
  'why-tls',
  'certificates',
  'chain-of-trust',
  'tls-handshake',
  's-client',
  'self-signed-warning',
  'trust-the-cafe-ca',
] as const;

const TOOLBOX_X = -4;
const PROXY_X = 2.5;
const TUNNEL_FROM = TOOLBOX_X + 0.6;
const TUNNEL_TO = PROXY_X - 0.7;
const HIDDEN = -1.5;

function shown(position: Vec3, visible: boolean): Vec3 {
  return visible ? position : [position[0], HIDDEN, position[2]];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const tunnel = index === 0 || index === 6;
  const certificate = index >= 1;
  const chain = index >= 2;
  const handshake = index === 3;
  const copyAtToolbox = index === 4 || index === 5;
  const tunnelLength = TUNNEL_TO - TUNNEL_FROM;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The toolbox, and its trust store */}
      <Block
        position={[TOOLBOX_X, 0.6, 0]}
        size={[1.2, 1.2, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('toolbox')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={shown([TOOLBOX_X, 0.35, -1.6], chain)}
        size={[1.2, 0.7, 0.9]}
        color={palette.slate}
        highlighted={highlight.has('trust-store')}
        reducedMotion={reducedMotion}
      />
      {/* A copy of the café's CA, added to the trust store with --cacert */}
      <Block
        position={shown([TOOLBOX_X, 0.85, -1.6], index === 6)}
        size={[0.5, 0.3, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('ca-copy')}
        reducedMotion={reducedMotion}
      />
      {/* The warning while the café's CA isn't trusted */}
      <Block
        position={shown([TOOLBOX_X, 1.7, 0], index === 5)}
        size={[0.7, 0.7, 0.2]}
        color={palette.pink}
        highlighted={highlight.has('warning')}
        reducedMotion={reducedMotion}
      />

      {/* The proxy, its certificate, and the CA that signed it */}
      <Block
        position={[PROXY_X, 0.7, 0]}
        size={[1.4, 1.4, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('proxy')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={shown([PROXY_X, 1.5, 0], certificate)}
        size={[1, 0.12, 0.7]}
        color={palette.orange}
        highlighted={highlight.has('certificate')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={shown([PROXY_X, 1.55, -1.1], chain)}
        size={[0.1, 0.1, 1.5]}
        color={palette.yellow}
        highlighted={highlight.has('chain')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={shown([PROXY_X, 1.6, -2.2], chain)}
        size={[1, 1, 0.8]}
        color={palette.yellow}
        highlighted={highlight.has('ca')}
        reducedMotion={reducedMotion}
      />

      {/* The handshake: a client hello going right, a server hello and a copy of the certificate coming back */}
      <Block
        position={shown([(TUNNEL_FROM + TUNNEL_TO) / 2, 0.6, 0], handshake)}
        size={[tunnelLength, 0.08, 0.08]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={shown([TUNNEL_FROM + tunnelLength * 0.75, 0.85, 0.35], handshake)}
        size={[0.45, 0.35, 0.35]}
        color={palette.teal}
        highlighted={highlight.has('client-hello')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={shown([TUNNEL_FROM + tunnelLength * 0.3, 0.85, -0.35], handshake)}
        size={[0.45, 0.35, 0.35]}
        color={palette.violet}
        highlighted={highlight.has('server-hello')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={
          copyAtToolbox
            ? [TOOLBOX_X + 0.9, 0.9, 0.9]
            : shown([TUNNEL_FROM + tunnelLength * 0.45, 0.85, -0.35], handshake)
        }
        size={[0.6, 0.1, 0.45]}
        color={palette.orange}
        highlighted={highlight.has('certificate-copy')}
        reducedMotion={reducedMotion}
      />

      {/* The TLS tunnel: see-through, carrying HTTP encrypted */}
      <Block
        position={shown([(TUNNEL_FROM + TUNNEL_TO) / 2, 0.6, 0], tunnel)}
        size={[tunnelLength, 0.6, 1]}
        color={palette.teal}
        opacity={0.4}
        highlighted={highlight.has('tunnel')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
