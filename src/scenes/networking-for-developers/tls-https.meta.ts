import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Networking for Developers · TLS & HTTPS — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. The toolbox is teal with a grey trust store beside it; the proxy is violet with an orange
 * certificate on top; the café's CA is a yellow block behind the proxy; the TLS tunnel is a see-through teal pipe.
 */
export default defineSceneMeta({
  title:
    'A TLS connection between the toolbox and the café’s proxy, with the certificate, the café’s CA and the trust store',
  fallback: {
    image: '/scenes/networking-for-developers-tls-https.svg',
    alt: 'Three panels. First, "Certificate and chain": a violet proxy carries an orange certificate for learn-cafe.test, joined by a line up to a yellow block, the Learn Cafe Practice CA, which signed it and signed itself. Second, "Handshake": a teal toolbox and the proxy exchange Client hello, Server hello, Certificate and Finished along a line, then a see-through teal tunnel forms between them. Third, "Trust": beside the toolbox is a grey trust store. With the café’s CA missing from it, a pink warning appears; with a copy of the CA added, the warning goes and the tunnel carries the request.',
  },
  initial: {
    camera: { position: [0, 6.5, 10], target: [0, 0.6, 0] },
    description:
      'A teal box on the left is the toolbox. A violet box on the right is the café’s proxy, listening for HTTPS on port 443.',
  },
  steps: {
    'why-tls': {
      camera: { position: [-0.5, 6, 9], target: [-0.5, 0.6, 0] },
      highlight: ['tunnel'],
      keyTerm: 'TLS',
      description:
        'A see-through teal tunnel forms between the toolbox and the proxy. Inside it, HTTP travels encrypted, can’t be changed unnoticed, and only reaches the real proxy.',
    },
    certificates: {
      camera: { position: [2, 5, 7], target: [2, 1, 0] },
      highlight: ['certificate'],
      keyTerm: 'Certificate',
      description:
        'An orange card sits on top of the proxy: its certificate. It names learn-cafe.test, holds the proxy’s public key and its dates, and says who signed it.',
    },
    'chain-of-trust': {
      camera: { position: [0, 6.5, 9], target: [0, 1, -0.5] },
      highlight: ['ca', 'chain', 'trust-store'],
      keyTerm: 'Chain of trust',
      description:
        'A line runs from the certificate up to a yellow block behind the proxy: the Learn Cafe Practice CA, which signed it and signed itself. Beside the toolbox, a grey trust store holds the root CAs it already trusts. The café’s CA isn’t one of them.',
    },
    'tls-handshake': {
      camera: { position: [-0.5, 6, 9], target: [-0.5, 0.6, 0] },
      highlight: ['client-hello', 'server-hello'],
      keyTerm: 'Handshake',
      description:
        'Before any HTTP, small blocks cross between them: a teal client hello goes to the proxy, and a violet server hello with an orange copy of the certificate comes back. Then both sides work out the same secret keys.',
    },
    's-client': {
      camera: { position: [-3, 5, 7], target: [-3, 0.8, 0] },
      highlight: ['certificate-copy', 'toolbox'],
      keyTerm: 'openssl s_client',
      description:
        'The orange copy of the certificate has arrived at the toolbox, where openssl s_client lays out the chain: the proxy’s certificate, then the CA that signed it.',
    },
    'self-signed-warning': {
      camera: { position: [-2.5, 5.5, 8], target: [-2.5, 0.8, 0] },
      highlight: ['warning', 'trust-store'],
      keyTerm: 'Self-signed',
      description:
        'A pink warning rises over the toolbox. The chain ends at the café’s own CA, which isn’t in the grey trust store, so the toolbox can’t tell the real proxy from an impostor and stops.',
    },
    'trust-the-cafe-ca': {
      camera: { position: [-0.5, 6, 9], target: [-0.5, 0.6, 0] },
      highlight: ['ca-copy', 'tunnel'],
      keyTerm: '--cacert',
      description:
        'A small yellow copy of the café’s CA drops into the trust store, as --cacert does. The warning disappears and the teal tunnel carries the request, with every check still on.',
    },
  },
  hotspots: [],
});
