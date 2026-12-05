import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Design Patterns · Observer — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The café kitchen calling "order ready" and every subscribed screen lighting up at once',
  fallback: {
    image: '/scenes/design-patterns-observer.svg',
    alt: 'Two panels. Before: an orange kitchen is joined by two fixed wires to a counter screen and a window screen. After: the kitchen holds a list of three yellow tiles, and calls "order ready" once; the counter screen, the window screen and a pink phone all light up teal together. Under the second panel: subscribe to join the list, unsubscribe to leave it.',
  },
  initial: {
    camera: { position: [0, 4, 10], target: [0, 1, 0] },
    description:
      'An orange kitchen stands on the left. On the right are two screens, one for the counter and one for the window, both dark.',
  },
  steps: {
    'kitchen-knows-every-screen': {
      camera: { position: [-0.5, 4, 9.5], target: [-0.5, 1, 0] },
      highlight: ['kitchen', 'wires'],
      keyTerm: 'Hard-wired',
      description:
        'Two grey wires run straight from the kitchen to the counter screen and the window screen. The kitchen is wired to exactly these two screens; adding another means rewiring the kitchen.',
    },
    'the-observer-pattern': {
      camera: { position: [-1, 4, 9], target: [-1, 1, 0] },
      highlight: ['list'],
      keyTerm: 'Subject and observers',
      description:
        'The wires are gone. Beside the kitchen, the subject, stands a list of two yellow tiles: one for each observer that has subscribed. The screens are no longer tied to the kitchen.',
    },
    'the-subscribing-kitchen': {
      camera: { position: [0, 4, 10], target: [0, 1, 0] },
      highlight: ['kitchen', 'screens'],
      keyTerm: 'Notify',
      description:
        'The kitchen finishes an order and calls order ready once. It goes down its list and both screens light up teal at the same moment.',
    },
    'subscribe-and-unsubscribe': {
      camera: { position: [0.5, 4, 9.5], target: [0.5, 1, 0] },
      highlight: ['list', 'counter-screen'],
      keyTerm: 'Unsubscribe',
      description:
        'The counter screen has unsubscribed: its tile has left the list and it stays dark. Only the window screen, still on the list, lights up when an order is ready.',
    },
    'a-text-alert': {
      camera: { position: [1, 4, 10], target: [1, 0.8, 0] },
      highlight: ['phone', 'list'],
      keyTerm: 'A new listener',
      description:
        'A pink phone, the text alert, subscribes and a third tile joins the list. When the order is ready, both screens and the phone light up together. The kitchen itself has not changed.',
    },
    'publish-subscribe-everywhere': {
      camera: { position: [0, 5, 11], target: [0.5, 1, 0] },
      highlight: ['screens', 'phone', 'bell'],
      keyTerm: 'Publish/subscribe',
      description:
        'A yellow bell subscribes as well, making four tiles on the list. One call from the kitchen, and every listener lights up: publish once, and every subscriber hears.',
    },
    'observer-pitfalls': {
      camera: { position: [0.5, 4, 9.5], target: [0.5, 1, 0] },
      highlight: ['counter-screen'],
      keyTerm: 'One listener can stop the rest',
      description:
        'The counter screen, first on the list, turns pink: it raised an error. The kitchen stops there, so the window screen, the phone and the bell after it stay dark and never hear.',
    },
  },
  hotspots: [
    {
      id: 'kitchen',
      label: 'Kitchen',
      explanation: 'The subject: it keeps the list of listeners and tells each one when an order is ready.',
      position: [-3.5, 1.9, 0],
    },
    {
      id: 'list',
      label: 'List of listeners',
      explanation: 'One tile for each listener that has subscribed. Unsubscribing takes a tile away.',
      position: [-1.8, 1.6, 0],
    },
  ],
});
