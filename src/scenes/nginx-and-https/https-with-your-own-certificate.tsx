import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './https-with-your-own-certificate.meta';

/**
 * Nginx & HTTPS · HTTPS with Your Own Certificate — your laptop (slate, left) and Nginx (a teal platform, centre) are
 * joined by two lanes: plain HTTP on 8080 (white, front) and HTTPS on 8443 (yellow, back). The café's app (pink) stands
 * behind Nginx on a plain white lane. The café's CA (violet, back left) with its key (orange) signs a certificate (a
 * white card), which then sits on Nginx next to Nginx's private key (orange). Requests are small white boxes; a 301 is
 * an orange box coming back on the HTTP lane. The laptop's copy of the CA certificate is a violet card, and a teal tick
 * shows the check passed. An old TLS 1.1 client (small, slate, front left) is stopped by a red block.
 */

const HIDDEN = -1.5;
const LAPTOP_X = -5.5;
const NGINX_X = -0.5;
const APP_X = 3.6;
const HTTPS_Z = -0.6;
const HTTP_Z = 0.7;
const OLD_Z = 2.2;
const CA_X = -3.5;
const CA_Z = -2.6;
const REFUSED_RED = '#e5484d';

const CERT_ON_NGINX = ['nginx-does-the-tls', 'listen-ssl', 'redirect-to-https', 'check-the-connection', 'modern-tls'];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const certOnNginx = CERT_ON_NGINX.includes(step);
  const caShown = step === 'make-a-ca' || step === 'check-the-connection';

  // The request on the HTTPS lane: travelling to Nginx, or at the app once decrypted.
  const httpsRequestX =
    step === 'nginx-does-the-tls'
      ? APP_X - 1.2
      : step === 'redirect-to-https' || step === 'check-the-connection' || step === 'modern-tls'
        ? NGINX_X - 2
        : null;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Your laptop */}
      <Block
        position={[LAPTOP_X, 0.4, 0]}
        size={[1.2, 0.8, 1.1]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />

      {/* The HTTPS lane (8443) and the plain HTTP lane (8080) */}
      <Block
        position={[-3.1, 0.04, HTTPS_Z]}
        size={[3.6, 0.08, 0.45]}
        color={palette.yellow}
        highlighted={highlight.has('https-lane')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.1, 0.02, HTTP_Z]}
        size={[3.6, 0.04, 0.45]}
        color="#ffffff"
        highlighted={highlight.has('http-lane')}
        reducedMotion={reducedMotion}
      />

      {/* Nginx */}
      <Block
        position={[NGINX_X, 0.1, 0]}
        size={[2.6, 0.2, 2.6]}
        color={palette.teal}
        highlighted={highlight.has('nginx')}
        reducedMotion={reducedMotion}
      />

      {/* The certificate (white card) and Nginx's private key (orange), once the CA has signed it */}
      <Block
        position={certOnNginx ? [NGINX_X - 0.4, 0.45, HTTPS_Z] : [CA_X + 1.2, caShown ? 0.45 : HIDDEN, CA_Z]}
        size={[0.7, 0.5, 0.08]}
        color="#ffffff"
        highlighted={highlight.has('certificate')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[NGINX_X + 0.5, certOnNginx ? 0.35 : HIDDEN, HTTPS_Z]}
        size={[0.35, 0.3, 0.35]}
        color={palette.orange}
        highlighted={highlight.has('server-key')}
        reducedMotion={reducedMotion}
      />

      {/* Behind Nginx: a plain lane to the café's app */}
      <Block position={[1.6, 0.02, 0]} size={[2.2, 0.04, 0.4]} color="#ffffff" reducedMotion={reducedMotion} />
      <Block
        position={[APP_X, 0.7, 0]}
        size={[1, 1.4, 1]}
        color={palette.pink}
        highlighted={highlight.has('app')}
        reducedMotion={reducedMotion}
      />

      {/* The café's certificate authority and its key */}
      <Block
        position={[CA_X, caShown ? 0.5 : HIDDEN, CA_Z]}
        size={[1, 1, 1]}
        color={palette.violet}
        highlighted={highlight.has('ca')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[CA_X - 0.8, caShown ? 0.2 : HIDDEN, CA_Z]}
        size={[0.35, 0.3, 0.35]}
        color={palette.orange}
        highlighted={highlight.has('ca')}
        reducedMotion={reducedMotion}
      />

      {/* A request on the HTTPS lane */}
      <Block
        position={[
          httpsRequestX ?? 0,
          httpsRequestX === null ? HIDDEN : 0.3,
          httpsRequestX === APP_X - 1.2 ? 0 : HTTPS_Z,
        ]}
        size={[0.3, 0.3, 0.3]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />

      {/* A request on the plain HTTP lane, and the 301 that sends it back */}
      <Block
        position={[NGINX_X - 1.8, step === 'redirect-to-https' ? 0.3 : HIDDEN, HTTP_Z]}
        size={[0.3, 0.3, 0.3]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />
      <Block
        position={[LAPTOP_X + 1.3, step === 'redirect-to-https' ? 0.3 : HIDDEN, HTTP_Z]}
        size={[0.45, 0.35, 0.4]}
        color={palette.orange}
        highlighted={highlight.has('redirect')}
        reducedMotion={reducedMotion}
      />

      {/* curl --cacert: the laptop's copy of the CA certificate, and the tick when the check passes */}
      <Block
        position={[LAPTOP_X, step === 'check-the-connection' ? 1.05 : HIDDEN, 0]}
        size={[0.6, 0.45, 0.08]}
        color={palette.violet}
        highlighted={highlight.has('ca-copy')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[LAPTOP_X + 1, step === 'check-the-connection' ? 0.3 : HIDDEN, HTTPS_Z]}
        size={[0.35, 0.35, 0.35]}
        color={palette.teal}
        highlighted={highlight.has('tick')}
        reducedMotion={reducedMotion}
      />

      {/* An old TLS 1.1 client, its lane, and the red block that refuses it */}
      <Block
        position={[LAPTOP_X, step === 'modern-tls' ? 0.25 : HIDDEN, OLD_Z]}
        size={[0.8, 0.5, 0.7]}
        color={palette.slate}
        highlighted={highlight.has('old-client')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.4, step === 'modern-tls' ? 0.02 : HIDDEN, OLD_Z]}
        size={[3.4, 0.04, 0.35]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />
      <Block
        position={[NGINX_X - 1.6, step === 'modern-tls' ? 0.35 : HIDDEN, OLD_Z]}
        size={[0.4, 0.7, 0.6]}
        color={REFUSED_RED}
        highlighted={highlight.has('refused')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
