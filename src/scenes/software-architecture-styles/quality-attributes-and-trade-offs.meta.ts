import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Software Architecture Styles · Quality Attributes & Trade-offs — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    "Five sliders for the café app's qualities, where pushing one up pulls another down: performance, scalability, maintainability, cost and correctness",
  fallback: {
    image: '/scenes/software-architecture-styles-quality-attributes-and-trade-offs.svg',
    alt: "Three panels, each with five upright sliders: orange performance, teal scalability, violet maintainability, yellow cost (higher is cheaper) and pink correctness. First: splitting the app into many programs pushes scalability up while maintainability and cost drop. Second: the menu cache pushes performance up while correctness drops, and a yellow menu tag saying £3.20 does not match a white bill saying £3.40. Third: the Learn Café's ranking, with correctness and maintainability high, cost in the middle and performance and scalability low.",
  },
  initial: {
    camera: { position: [0, 3.5, 10], target: [0, 1.4, 0] },
    description:
      'Five upright sliders stand in a row on a slate base: orange performance, teal scalability, violet maintainability, yellow cost and pink correctness. Every knob sits in the middle.',
  },
  steps: {
    'what-quality-attributes-are': {
      camera: { position: [0, 3.5, 10], target: [0, 1.4, 0] },
      highlight: ['knobs'],
      keyTerm: 'Quality attributes',
      description:
        "All five knobs glow, each halfway up its slider. Each slider is one quality of the café's app: how fast, how well it grows, how easy to change, how cheap and how right it is. Higher is better; for cost, higher means cheaper.",
    },
    'trade-offs': {
      camera: { position: [-2, 4, 9], target: [0, 1.4, 0] },
      highlight: ['scalability', 'maintainability', 'cost'],
      keyTerm: 'Trade-off',
      description:
        'Splitting the app into many programs: the teal scalability knob rises to the top, while the violet maintainability knob and the yellow cost knob sink low. Pushing one slider up pulls others down.',
    },
    'measure-the-cache': {
      camera: { position: [2, 4, 9], target: [0, 1.4, 0] },
      highlight: ['performance', 'correctness'],
      keyTerm: 'Menu cache',
      description:
        'Switching on the menu cache: the orange performance knob rises, as database reads fall from 1,000 to 1, and the pink correctness knob drops, as none of the next 10 menus shows the new price.',
    },
    'see-the-stale-price': {
      camera: { position: [4, 3, 6], target: [2.5, 1.2, 0] },
      highlight: ['correctness', 'tags'],
      keyTerm: 'Stale price',
      description:
        "Beside the low pink correctness knob stand two tags that don't match: a yellow menu tag for £3.20, from the cache, and a taller white bill for £3.40, from the database. The menu and the bill disagree.",
    },
    'rank-what-matters': {
      camera: { position: [0, 3.5, 10], target: [0, 1.4, 0] },
      highlight: ['correctness', 'maintainability'],
      keyTerm: 'Ranking',
      description:
        "The Learn Café's ranking: pink correctness and violet maintainability sit near the top, yellow cost in the middle, and orange performance and teal scalability low down. The tags are gone, because the cache stays off.",
    },
  },
  hotspots: [
    {
      id: 'sliders',
      label: 'Quality sliders',
      explanation: 'Each slider is one quality attribute; moving one often moves another the other way.',
      position: [0, 3.2, 0],
    },
  ],
});
