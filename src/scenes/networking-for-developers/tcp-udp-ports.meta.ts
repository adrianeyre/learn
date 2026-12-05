import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Networking for Developers · TCP, UDP & Ports — Scene data (no Three.js): per-Step camera and captions and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title: 'The toolbox talking to the orders service through a numbered door, by TCP handshake and by UDP datagram',
  fallback: {
    image: '/scenes/networking-for-developers-tcp-udp-ports.svg',
    alt: 'On the left, the grey toolbox. On the right, the teal orders service with a row of yellow doors on its front, one marked 8002, and behind it a pink DNS server with a door marked 53. Three arrows run between the toolbox and the orders door: SYN, then SYN-ACK back, then ACK, inside a see-through tube, the TCP connection. Below, loose postcards fly from the toolbox to the DNS server: UDP datagrams, with no tube.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 0.8, 0] },
    description:
      'The grey toolbox stands on the left, and the teal orders service on the right, with a pink DNS server behind it.',
  },
  steps: {
    'ports-and-sockets': {
      camera: { position: [2, 3.5, 7], target: [2, 0.8, 0] },
      highlight: ['doors'],
      keyTerm: 'Ports',
      description:
        'A row of small yellow doors lights up on the front of the orders service: its ports. One of them, 8002, is where the orders program listens.',
    },
    'tcp-connections': {
      camera: { position: [0, 4.5, 9], target: [0, 0.8, 0] },
      highlight: ['tube'],
      keyTerm: 'TCP connection',
      description:
        'A see-through tube joins the toolbox to the orders service’s door: a TCP connection. Packets travel inside it, numbered and in order.',
    },
    'three-way-handshake': {
      camera: { position: [0, 4, 8], target: [0, 0.8, 0] },
      highlight: ['syn', 'syn-ack', 'ack'],
      keyTerm: 'Three-way handshake',
      description:
        'Three packets cross between the toolbox and the orders door: a purple SYN goes over, an orange SYN-ACK comes back, and a teal ACK goes over again. Only then does the tube open for data.',
    },
    'udp-datagrams': {
      camera: { position: [0, 5, 10], target: [0, 0.6, -1] },
      highlight: ['datagrams', 'dns'],
      keyTerm: 'UDP datagrams',
      description:
        'Loose yellow postcards fly from the toolbox straight to the pink DNS server’s door, with no tube and no handshake: UDP datagrams. Each one travels alone.',
    },
    'well-known-ports': {
      camera: { position: [2, 3.5, 7], target: [2, 0.8, -0.5] },
      highlight: ['doors', 'dns-door'],
      keyTerm: 'Well-known ports',
      description:
        'The doors glow again, along with the DNS server’s door, 53. Well-known services always wait at the same door: 22 for SSH, 53 for DNS, 80 for HTTP and 443 for HTTPS.',
    },
    'listening-sockets': {
      camera: { position: [3, 3, 6], target: [2, 0.8, 0] },
      highlight: ['listening'],
      keyTerm: 'ss -ltn',
      description:
        'Only one door, 8002, stays lit: the one with a program listening behind it. That’s what ss shows on the server, a list of the doors where someone is waiting.',
    },
    'testing-with-nc': {
      camera: { position: [0, 4.5, 9], target: [0, 0.8, 0] },
      highlight: ['probe', 'rst'],
      keyTerm: 'nc -zv',
      description:
        'The toolbox knocks on two doors. At the listening door a teal packet gets in: succeeded. At a closed door a pink packet bounces straight back: refused.',
    },
  },
  hotspots: [],
});
