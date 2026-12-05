import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Nginx & HTTPS · HTTPS with Your Own Certificate — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture. Your laptop (left, slate) talks to Nginx (centre, a teal platform) along
 * two lanes: plain HTTP on 8080 (white, front) and HTTPS on 8443 (yellow, back). Behind Nginx stands the café's app
 * (pink), reached over plain HTTP inside Docker's network. The café's own certificate authority (violet, back left)
 * signs a certificate (a white card) that moves onto Nginx, next to its private key (orange). A teal tick by the laptop
 * means curl --cacert checked the certificate; a red block stops an old TLS 1.1 client (small, slate, front left).
 */
export default defineSceneMeta({
  title:
    'HTTPS at the Learn Café: your own certificate authority signs a certificate for localhost, Nginx serves HTTPS on 8443 with it, plain HTTP on 8080 is redirected, curl checks the certificate with the CA, and an old TLS 1.1 client is refused',
  fallback: {
    image: '/scenes/nginx-and-https-https-with-your-own-certificate.svg',
    alt: "Top left, the Learn Café Local CA, made with openssl req -x509, signs the server's certificate for localhost (subject alternative names localhost and 127.0.0.1). The certificate and its private key go to Nginx, in the middle. On the left, your laptop sends a request to Nginx on port 8080 over plain HTTP and gets 301 Moved Permanently to https://localhost:8443/; it then connects on port 8443 over TLS 1.3 and checks the certificate with curl --cacert certs/ca.crt: verified. Behind Nginx, the café's app gets the request as plain HTTP inside Docker's network. Bottom left, an old client offering only TLS 1.1 is refused, because ssl_protocols is TLSv1.2 TLSv1.3.",
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.4, 0] },
    description:
      "Your laptop stands on the left, Nginx in the middle and the café's app on the right. Two lanes lead to Nginx: plain HTTP on 8080 at the front, HTTPS on 8443 at the back.",
  },
  steps: {
    'nginx-does-the-tls': {
      camera: { position: [0, 6, 8.5], target: [0, 0.4, -0.3] },
      highlight: ['https-lane', 'nginx'],
      keyTerm: 'TLS termination',
      description:
        "A request travels to Nginx inside the yellow HTTPS lane, encrypted. Nginx holds the certificate and the private key, decrypts the request and passes it to the café's app as plain HTTP inside Docker's network.",
    },
    'make-a-ca': {
      camera: { position: [-3, 5, 3], target: [-3, 0.4, -2.6] },
      highlight: ['ca', 'certificate'],
      keyTerm: 'Certificate authority',
      description:
        "Top left, the café's own certificate authority, a violet block with its orange key, signs a white certificate for localhost. Nobody trusts this CA unless you tell them to.",
    },
    'listen-ssl': {
      camera: { position: [-0.5, 5, 5.5], target: [-0.5, 0.4, -0.4] },
      highlight: ['certificate', 'server-key'],
      keyTerm: 'listen 8443 ssl',
      description:
        'The signed certificate has moved onto Nginx, next to its private key. Nginx now speaks TLS on port 8443, the yellow lane.',
    },
    'redirect-to-https': {
      camera: { position: [-2.5, 5.5, 6.5], target: [-2.5, 0.3, 0] },
      highlight: ['http-lane', 'redirect'],
      keyTerm: '301 to HTTPS',
      description:
        'A request on the white plain HTTP lane, port 8080, gets an orange 301 redirect back. The next request goes the right way: along the yellow HTTPS lane to port 8443.',
    },
    'check-the-connection': {
      camera: { position: [-4, 4.5, 5], target: [-4.5, 0.4, -0.4] },
      highlight: ['ca-copy', 'tick'],
      keyTerm: 'curl --cacert',
      description:
        "Your laptop holds a copy of the CA's certificate, the violet card. It checks the certificate Nginx sends against it, and a teal tick shows the chain, the name and the dates all passed.",
    },
    'modern-tls': {
      camera: { position: [-2, 5.5, 7.5], target: [-2, 0.3, 1] },
      highlight: ['old-client', 'refused'],
      keyTerm: 'ssl_protocols',
      description:
        'An old client at the front left offers only TLS 1.1. A red block at Nginx stops it: only TLS 1.2 and 1.3 are allowed. Your laptop still connects with TLS 1.3.',
    },
  },
  hotspots: [
    {
      id: 'ca',
      label: 'Certificate authority',
      explanation:
        'Made with openssl req -x509. Its key signs certificates; its certificate goes to clients with --cacert.',
      position: [-3.5, 1, -2.6],
    },
    {
      id: 'certificate',
      label: 'Certificate and key',
      explanation:
        'ssl_certificate and ssl_certificate_key: the certificate is sent to every client; the key never leaves Nginx.',
      position: [-0.5, 1, -0.6],
    },
    {
      id: 'redirect',
      label: 'Redirect to HTTPS',
      explanation: 'return 301 https://$host:8443$request_uri on the plain HTTP server.',
      position: [-2.5, 0.6, 0.8],
    },
  ],
});
