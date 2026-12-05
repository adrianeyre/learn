import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Nginx & HTTPS · Real Certificates: Let's Encrypt & ACME — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture. The café's server (centre, a teal platform) runs Nginx with certbot (an
 * orange block) and the ACME challenge folder (a white slab). Let's Encrypt (back right, a tall violet tower) checks
 * the domain: over the white lane for HTTP-01 (a yellow token in the folder), or by looking up a yellow TXT record in
 * DNS (front right, slate) for DNS-01. A white certificate card comes back to Nginx. Lifetime bars (front) show 90 days
 * shrinking to 47, with a renewal arrow (teal). A visitor's browser (left, slate) gets a yellow HSTS badge, and its
 * plain HTTP lane disappears.
 */
export default defineSceneMeta({
  title:
    "Let's Encrypt checking the café's domain with ACME: an HTTP-01 token served by Nginx or a DNS-01 TXT record, certbot receiving and renewing a short-lived certificate, and HSTS keeping a browser on HTTPS",
  fallback: {
    image: '/scenes/nginx-and-https-real-certificates-lets-encrypt-acme.svg',
    alt: "In the middle, the café's server for learn-cafe.example runs Nginx and certbot. 1, certbot orders a certificate from Let's Encrypt, on the right, and gets a token. 2a, HTTP-01: certbot writes the token to /var/www/acme/.well-known/acme-challenge/, and Let's Encrypt fetches it from http://learn-cafe.example/.well-known/acme-challenge/<token> on port 80. 2b, or DNS-01: a TXT record at _acme-challenge.learn-cafe.example, the only way to get a wildcard. 3, Let's Encrypt signs the certificate, saved as fullchain.pem and privkey.pem. Below, certificate lifetimes: 90 days now, 47 days by 2029, so certbot renew runs twice a day and renews 30 days before expiry. On the left, a browser that has seen Strict-Transport-Security: max-age=300 uses only HTTPS; start with a small max-age.",
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.4, 0] },
    description:
      "The café's server is in the middle, running Nginx and certbot. Let's Encrypt stands at the back right, the domain's DNS at the front right, and a visitor's browser on the left.",
  },
  steps: {
    'prove-you-own-the-domain': {
      camera: { position: [1.5, 6, 8], target: [1.5, 0.6, -0.5] },
      highlight: ['certbot', 'ca'],
      keyTerm: 'ACME',
      description:
        "certbot, the orange block on the café's server, sends an order to Let's Encrypt, the violet tower. Let's Encrypt answers with a challenge: prove you control learn-cafe.example.",
    },
    'http-01': {
      camera: { position: [1, 5, 6], target: [1, 0.4, -0.8] },
      highlight: ['token', 'acme-folder'],
      keyTerm: 'HTTP-01',
      description:
        "A yellow token sits in Nginx's ACME folder. Let's Encrypt fetches it along the white lane over plain HTTP on port 80, at /.well-known/acme-challenge/ and the token's name.",
    },
    'dns-01': {
      camera: { position: [3, 5, 6.5], target: [3, 0.4, 1] },
      highlight: ['dns', 'txt-record'],
      keyTerm: 'DNS-01',
      description:
        "Instead of a file, a yellow TXT record appears in the domain's DNS, the slate block at the front right. Let's Encrypt looks it up; the café's server is never contacted.",
    },
    certbot: {
      camera: { position: [0.5, 5, 6], target: [0.5, 0.5, -0.5] },
      highlight: ['certificate', 'certbot'],
      keyTerm: 'certbot',
      description:
        "The challenge passed, so Let's Encrypt signs the certificate. The white certificate card has arrived on the café's server, where certbot saves it for Nginx as fullchain.pem and privkey.pem.",
    },
    'short-lived-certificates': {
      camera: { position: [-0.5, 5, 7], target: [-0.5, 0.3, 1.8] },
      highlight: ['lifetimes', 'renewal'],
      keyTerm: 'Automatic renewal',
      description:
        'At the front, two lifetime bars: 90 days now, and a shorter 47 days by 2029. The teal arrow is certbot renew, running by itself, bringing a new certificate well before the old one runs out.',
    },
    hsts: {
      camera: { position: [-3, 5, 6.5], target: [-3.5, 0.4, 0] },
      highlight: ['browser', 'hsts'],
      keyTerm: 'HSTS',
      description:
        "The visitor's browser wears a yellow HSTS badge. Its plain HTTP lane has gone: for the next max-age seconds it reaches the café only along the HTTPS lane.",
    },
  },
  hotspots: [
    {
      id: 'ca',
      label: "Let's Encrypt",
      explanation: 'A public CA every browser trusts. It signs a certificate only after an ACME challenge passes.',
      position: [4, 2, -2.2],
    },
    {
      id: 'token',
      label: 'HTTP-01 token',
      explanation: 'Served from /var/www/acme at /.well-known/acme-challenge/<token>, over plain HTTP on port 80.',
      position: [-0.5, 0.6, 0.8],
    },
    {
      id: 'hsts',
      label: 'HSTS',
      explanation: 'Strict-Transport-Security: max-age=300. Only HTTPS for this site, for 300 seconds.',
      position: [-5.5, 1.2, 0],
    },
  ],
});
