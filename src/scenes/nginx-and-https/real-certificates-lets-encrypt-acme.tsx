import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './real-certificates-lets-encrypt-acme.meta';

/**
 * Nginx & HTTPS · Real Certificates: Let's Encrypt & ACME — the café's server (a teal platform, centre) holds certbot
 * (orange) and the ACME challenge folder (a white slab, front). Let's Encrypt (a tall violet tower, back right) reaches
 * the server along a white lane for HTTP-01, where a yellow token waits in the folder; for DNS-01, a yellow TXT record
 * sits on the domain's DNS (slate, front right). The signed certificate (a white card) travels from the tower to the
 * server. Two lifetime bars at the front (teal for 90 days, yellow for 47) and a teal renewal arrow show short lives
 * and automatic renewal. The browser (slate, left) has an HTTPS lane (yellow) and a plain HTTP lane (white), which
 * disappears once it wears its yellow HSTS badge.
 */

const HIDDEN = -1.5;
const SERVER_X = -0.5;
const CA_X = 4;
const CA_Z = -2.2;
const DNS_X = 4;
const DNS_Z = 2;
const BROWSER_X = -5.5;
const HTTPS_Z = -0.5;
const HTTP_Z = 0.5;
const LIFE_Z = 3;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const certArrived = step === 'certbot' || step === 'short-lived-certificates' || step === 'hsts';
  const hsts = step === 'hsts';
  const lifetimes = step === 'short-lived-certificates';

  // The order travelling to Let's Encrypt, then the certificate coming back.
  const orderX = step === 'prove-you-own-the-domain' ? 2 : null;
  // Hidden beside Let's Encrypt until it's signed, so it rises out of the tower's side in the certbot shot.
  const certPosition: [number, number, number] = certArrived ? [SERVER_X + 0.6, 0.45, -0.6] : [CA_X - 1, HIDDEN, CA_Z];

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The café's server: Nginx, certbot and the ACME challenge folder */}
      <Block
        position={[SERVER_X, 0.1, 0]}
        size={[2.6, 0.2, 2.6]}
        color={palette.teal}
        highlighted={highlight.has('server')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SERVER_X - 0.6, 0.5, -0.6]}
        size={[0.7, 0.6, 0.7]}
        color={palette.orange}
        highlighted={highlight.has('certbot')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SERVER_X, 0.26, 0.8]}
        size={[1.2, 0.12, 0.6]}
        color="#ffffff"
        highlighted={highlight.has('acme-folder')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SERVER_X, step === 'http-01' ? 0.45 : HIDDEN, 0.8]}
        size={[0.3, 0.25, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('token')}
        reducedMotion={reducedMotion}
      />

      {/* Let's Encrypt, and the lane it uses to reach the server */}
      <Block
        position={[CA_X, 1, CA_Z]}
        size={[1.2, 2, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('ca')}
        reducedMotion={reducedMotion}
      />
      <Block position={[1.8, 0.02, -0.9]} size={[2.6, 0.04, 0.35]} color="#ffffff" reducedMotion={reducedMotion} />
      <Block
        position={[orderX ?? 0, orderX === null ? HIDDEN : 0.3, -0.9]}
        size={[0.3, 0.3, 0.3]}
        color={palette.orange}
        reducedMotion={reducedMotion}
      />
      {/* A request from Let's Encrypt for the token */}
      <Block
        position={[1.3, step === 'http-01' ? 0.3 : HIDDEN, -0.9]}
        size={[0.3, 0.3, 0.3]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />

      {/* The domain's DNS, and the TXT record for DNS-01 */}
      <Block
        position={[DNS_X, 0.4, DNS_Z]}
        size={[1.2, 0.8, 1]}
        color={palette.slate}
        highlighted={highlight.has('dns')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[DNS_X, step === 'dns-01' ? 1 : HIDDEN, DNS_Z]}
        size={[0.8, 0.4, 0.08]}
        color={palette.yellow}
        highlighted={highlight.has('txt-record')}
        reducedMotion={reducedMotion}
      />

      {/* The signed certificate */}
      <Block
        position={certPosition}
        size={[0.7, 0.5, 0.08]}
        color="#ffffff"
        highlighted={highlight.has('certificate')}
        reducedMotion={reducedMotion}
      />

      {/* Certificate lifetimes, and automatic renewal */}
      <Block
        position={[-0.5, lifetimes ? 0.15 : HIDDEN, LIFE_Z - 0.4]}
        size={[4.5, 0.3, 0.4]}
        color={palette.teal}
        highlighted={highlight.has('lifetimes')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.6, lifetimes ? 0.15 : HIDDEN, LIFE_Z + 0.3]}
        size={[2.3, 0.3, 0.4]}
        color={palette.yellow}
        highlighted={highlight.has('lifetimes')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SERVER_X + 1.5, lifetimes ? 0.5 : HIDDEN, 1.4]}
        size={[0.25, 0.25, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('renewal')}
        reducedMotion={reducedMotion}
      />

      {/* A visitor's browser, its HTTPS and plain HTTP lanes, and its HSTS badge */}
      <Block
        position={[BROWSER_X, 0.4, 0]}
        size={[1.2, 0.8, 1.1]}
        color={palette.slate}
        highlighted={highlight.has('browser')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.4, 0.04, HTTPS_Z]}
        size={[3, 0.08, 0.4]}
        color={palette.yellow}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.4, hsts ? HIDDEN : 0.02, HTTP_Z]}
        size={[3, 0.04, 0.4]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />
      <Block
        position={[BROWSER_X, hsts ? 1 : HIDDEN, 0]}
        size={[0.5, 0.4, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('hsts')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
