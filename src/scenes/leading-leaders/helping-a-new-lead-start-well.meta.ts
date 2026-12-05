import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Leading Leaders · Helping a New Lead Start Well — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A new lead’s first 90 days as a path: learn, early wins and agreed expectations, with the traps beside it',
  fallback: {
    image: '/scenes/leading-leaders-helping-a-new-lead-start-well.svg',
    alt: 'A path of three sections runs from left to right across the first 90 days: learn (teal), early wins (yellow) and building on them (orange). Rosa, a grey figure, stands at the start, with you, a purple figure, beside her. Along the path, a row of columns rises from short to tall, crossing a dashed line marked break-even. On the learn section stand small blocks for the people and things Rosa learns from. On the early wins section, a yellow block for the earlier pastry delivery glows. At the start, a purple note with five small blocks shows the expectations you agree: situation, expectations, style, resources and development. Pink blocks beside the path mark the traps: rushing to act, coming in with the answer, doing too much and sticking with what you know.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.5, 0] },
    description: 'An empty floor. Rosa, a grey figure, stands at the left, with you, a purple figure, beside her.',
  },
  steps: {
    'why-the-start-matters': {
      camera: { position: [0, 7, 11], target: [0, 0.5, 0] },
      highlight: ['value'],
      keyTerm: 'Break-even point',
      description:
        'A path of three sections stretches across the first 90 days: learn (teal), early wins (yellow) and building on them (orange). A row of columns rises along it from short to tall and crosses a dashed break-even line: the point where Rosa adds more than she uses.',
    },
    'plan-to-learn': {
      camera: { position: [-4, 6, 8], target: [-3, 0.5, 0] },
      highlight: ['learn', 'sources'],
      keyTerm: 'Learning plan',
      description:
        'The teal learn section glows. Small blocks stand on it for what Rosa learns from: each person on her team, the regulars, the suppliers and the numbers.',
    },
    'early-wins': {
      camera: { position: [0, 6, 8], target: [0, 0.5, 0] },
      highlight: ['wins', 'pastries'],
      keyTerm: 'Early wins',
      description:
        'The yellow early wins section glows, and a yellow block for the earlier pastry delivery rises on it: small, visible and asked for by her team.',
    },
    'agree-expectations': {
      camera: { position: [-5, 6, 9], target: [-5, 0.5, 2] },
      highlight: ['note'],
      keyTerm: 'Agree expectations',
      description:
        'At the start of the path, a flat purple note appears with five small blocks on it: the situation, expectations, style, resources and Rosa’s development, agreed together in her first weeks.',
    },
    'spot-the-traps': {
      camera: { position: [0, 8, 10], target: [0, 0.3, -1.5] },
      highlight: ['traps'],
      keyTerm: 'Traps',
      description:
        'Pink blocks rise beside the path and glow: the traps of rushing to act, coming in with the answer, doing too much and sticking with what you know. The path runs between them.',
    },
  },
  hotspots: [],
});
