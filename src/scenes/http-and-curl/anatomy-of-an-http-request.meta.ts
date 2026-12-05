import { defineSceneMeta } from '../../lib/scene/types';

/**
 * HTTP & curl · Anatomy of an HTTP Request — Scene data (no Three.js): per-Step camera and descriptions, Hotspots
 * and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A request and a response stacked like two order slips: start line, headers, blank line and body',
  fallback: {
    image: '/scenes/http-and-curl-anatomy-of-an-http-request.svg',
    alt: 'Two stacks stand side by side like order slips. The left stack is a request: a purple request line on top, three yellow header strips, a gap for the blank line, and an orange body at the bottom. The right stack is a response with the same layout: a teal status line on top, yellow headers, a gap and an orange body. Behind them, a grey terminal shows curl -v, with an arrow marked greater-than pointing at the request and one marked less-than pointing at the response.',
  },
  initial: {
    camera: { position: [0, 3.5, 9], target: [0, 1.4, 0] },
    description:
      'Two stacks of layers stand side by side like order slips, a request on the left and a response on the right, in front of a grey terminal.',
  },
  steps: {
    'same-shape': {
      camera: { position: [0, 3.5, 9], target: [0, 1.4, 0] },
      highlight: ['request', 'response'],
      keyTerm: 'Same shape',
      description:
        'Both stacks glow. Each has the same four layers from top to bottom: a start line, a few header strips, a gap for the blank line, and a body.',
    },
    'request-line': {
      camera: { position: [-2, 3.2, 7], target: [-1.8, 2, 0] },
      highlight: ['request-line'],
      keyTerm: 'Request line',
      description:
        'The purple top layer of the request glows, split into three pieces: the method, the target and the HTTP version.',
    },
    'request-headers': {
      camera: { position: [-2, 3, 7], target: [-1.8, 1.6, 0] },
      highlight: ['request-headers'],
      keyTerm: 'Request headers',
      description:
        'Under the request line, three yellow strips glow: the headers Host, User-Agent and Accept. Below them is the gap, the blank line that ends them.',
    },
    'request-body': {
      camera: { position: [-2, 2.8, 7], target: [-1.8, 1, 0] },
      highlight: ['request-body'],
      keyTerm: 'Request body',
      description:
        'An orange body slides into the bottom of the request, under the gap, and two more yellow header strips appear above it: Content-Type and Content-Length.',
    },
    'status-line': {
      camera: { position: [2, 3.2, 7], target: [1.8, 2, 0] },
      highlight: ['status-line'],
      keyTerm: 'Status line',
      description:
        'The teal top layer of the response glows, split into three pieces: the HTTP version, the three-digit status code and the reason phrase.',
    },
    'response-headers-and-body': {
      camera: { position: [2, 3, 7], target: [1.8, 1.3, 0] },
      highlight: ['response-headers', 'response-body'],
      keyTerm: 'Response headers and body',
      description:
        'The response’s yellow header strips glow, then its orange body below the gap: everything curl -i prints after the status line.',
    },
    'curl-verbose': {
      camera: { position: [0, 3.8, 9.5], target: [0, 1.6, -0.5] },
      highlight: ['terminal', 'arrows'],
      keyTerm: 'curl -v',
      description:
        'The grey terminal behind the two stacks glows: it is where curl -v prints. A small arrow points from it to the request, for the lines marked with a greater-than sign, and another to the response, for the lines marked with a less-than sign.',
    },
    'a-request-with-a-body': {
      camera: { position: [0, 3.5, 9], target: [0, 1.2, 0] },
      highlight: ['request-body', 'response'],
      keyTerm: 'A request with a body',
      description:
        'The request carries its orange body, and the response stack answers beside it. The whole exchange is visible at once: request line, headers, blank line and body, then status line, headers, blank line and body.',
    },
  },
  hotspots: [
    {
      id: 'request',
      label: 'Request',
      explanation: 'Request line (method, target, version), headers, a blank line, then an optional body.',
      position: [-1.8, 2.7, 0],
    },
    {
      id: 'response',
      label: 'Response',
      explanation: 'Status line (version, status code, reason phrase), headers, a blank line, then the body.',
      position: [1.8, 2.7, 0],
    },
    {
      id: 'terminal',
      label: 'curl -v',
      explanation: '> marks lines sent, < marks lines received, * marks curl’s own notes, and the body has no mark.',
      position: [0, 2.6, -1.6],
    },
  ],
});
