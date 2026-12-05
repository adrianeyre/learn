import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Networking for Developers · DNS — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. The toolbox is teal, Docker's resolver violet, the café's DNS server orange with coloured
 * record cards on top, and the proxy yellow. A small slate block is the DNS question and answer as it travels.
 */
export default defineSceneMeta({
  title: 'A DNS lookup travelling from the toolbox through two resolvers to the café’s DNS server and back',
  fallback: {
    image: '/scenes/networking-for-developers-dns.svg',
    alt: 'Three panels. First, "Resolving a name": a teal toolbox on the left asks "learn-cafe.test?" along a line to a violet resolver, Docker’s DNS at 127.0.0.11, which asks an orange DNS server, the café’s at 172.30.80.53, and the answer 172.30.80.10 comes back, pointing at a yellow proxy on the right. Second, "Records": the orange DNS server holds five cards labelled A, AAAA, CNAME, MX and TXT, and the resolver has a slate cache box labelled TTL 60 s. Third, "/etc/hosts": a pink hosts file next to the toolbox sends learn-cafe.test straight to the orange menu-1 at 172.30.80.11, skipping the resolvers, while dig still asks DNS.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
    description:
      'On the left, a teal box: the toolbox. On the right, a yellow box: the café’s proxy at 172.30.80.10. The toolbox only knows the name learn-cafe.test.',
  },
  steps: {
    'names-to-addresses': {
      camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
      highlight: ['toolbox', 'proxy'],
      keyTerm: 'DNS',
      description:
        'The teal toolbox wants to reach the yellow proxy, but it only has a name, learn-cafe.test. A small grey block, the question “what is the address of learn-cafe.test?”, waits beside it.',
    },
    'resolving-a-name': {
      camera: { position: [-1, 6.5, 10], target: [-1, 0.6, 0] },
      highlight: ['resolver', 'dns-server', 'links'],
      keyTerm: 'Resolver',
      description:
        'Two servers appear between them: a violet resolver, Docker’s DNS at 127.0.0.11, and an orange DNS server, the café’s at 172.30.80.53. The grey question travels along the line from the toolbox to the resolver and on to the DNS server.',
    },
    'reading-dig': {
      camera: { position: [-2, 6, 9], target: [-2, 0.6, 0] },
      highlight: ['message', 'toolbox'],
      keyTerm: 'dig',
      description:
        'The grey block comes back to the toolbox as the answer: 172.30.80.10, with a TTL of 60 seconds, from the server that owns the name.',
    },
    'a-and-aaaa': {
      camera: { position: [1.5, 5.5, 7.5], target: [1.5, 0.9, 0] },
      highlight: ['record-a', 'record-aaaa'],
      keyTerm: 'A and AAAA',
      description:
        'Cards stack on top of the orange DNS server, one per record. A yellow card is the A record, an IPv4 address, and a teal card is the AAAA record, an IPv6 address.',
    },
    'cname-mx-txt': {
      camera: { position: [1.5, 5.5, 7.5], target: [1.5, 1.2, 0] },
      highlight: ['record-cname', 'record-mx', 'record-txt'],
      keyTerm: 'CNAME, MX, TXT',
      description:
        'Three more cards join the stack: violet for the CNAME alias www, orange for the MX record naming the mail server, and pink for the TXT records holding text.',
    },
    'ttl-and-caching': {
      camera: { position: [-1.5, 5.5, 7.5], target: [-1.5, 0.8, 0] },
      highlight: ['cache'],
      keyTerm: 'TTL',
      description:
        'A grey cache box sits on the violet resolver, holding a copy of the answer. It may keep the copy for the record’s TTL, 60 seconds, then throws it away and asks again.',
    },
    'etc-hosts': {
      camera: { position: [-1, 7, 10], target: [-1, 0.6, 0] },
      highlight: ['hosts', 'menu-1'],
      keyTerm: '/etc/hosts',
      description:
        'A pink file appears beside the toolbox: /etc/hosts. It sends learn-cafe.test straight to an orange box, menu-1 at 172.30.80.11, without asking the resolvers. The line to the resolvers is still there for dig, which ignores the file.',
    },
  },
  hotspots: [],
});
