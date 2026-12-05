import { defineSceneMeta } from '../../lib/scene/types';

/**
 * API Design · What Makes a Good API — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title: "The café's till, kitchen screen and delivery app, all reaching one ordering API through a single front door",
  fallback: {
    image: '/scenes/api-design-what-makes-a-good-api.svg',
    alt: 'Three panels. First: an orange till, a teal kitchen screen and a pink phone with the delivery app stand in front of a grey building, the ordering API, and yellow paths lead from all three to one purple front door. Second: the same building with its front door replaced by six small doors of different sizes and colours, and a pink scrap leaking out beside them, the first draft. Third: one tidy front door again, with four coloured signs on the roof for consistent, predictable, hard to misuse and documented, and many more phones queuing to use it.',
  },
  initial: {
    camera: { position: [0, 5, 11], target: [0, 1, 0] },
    description:
      "A grey building, the café's ordering API, stands at the back with one purple front door. In front of it stand an orange till, a teal kitchen screen and a pink phone running the delivery app.",
  },
  steps: {
    'what-an-api-is': {
      camera: { position: [0, 5, 11], target: [0, 1, 0] },
      highlight: ['clients', 'door'],
      keyTerm: 'Clients and an API',
      description:
        'Yellow paths run from the till, the kitchen screen and the delivery app to the same front door. Small white requests travel along each path. The three clients all use one ordering API.',
    },
    'get-the-practice-repo': {
      camera: { position: [4, 4.5, 8], target: [0, 1.2, -2] },
      highlight: ['api'],
      keyTerm: 'Practice Repository',
      description:
        "The camera moves in on the grey building. It's the café's ordering API, the small Python program you build on your own computer in this Lesson.",
    },
    'first-request': {
      camera: { position: [-3, 3.5, 6], target: [0, 0.8, -1] },
      highlight: ['door', 'request'],
      keyTerm: 'Request and response',
      description:
        'One white request sits on the doorstep, sent by curl. The door answers it with the menu. Every request a client sends comes through this one door.',
    },
    'what-good-looks-like': {
      camera: { position: [0, 5.5, 9], target: [0, 1.8, -2] },
      highlight: ['qualities'],
      keyTerm: 'Four qualities',
      description:
        'Four signs rise on the roof, teal, yellow, orange and violet: consistent, predictable, hard to misuse and documented. A good front door is easy to find, behaves the same way every time and only lets in what it should.',
    },
    'the-first-draft': {
      camera: { position: [2, 3.5, 7], target: [0, 1, -2] },
      highlight: ['draft-doors', 'leak'],
      keyTerm: 'A hurried first draft',
      description:
        "The one front door is gone. In its place are six small doors in different sizes and colours, one for each of the first draft's endpoints, and a pink scrap of private data, the cost price, leaks out beside them.",
    },
    'the-road-ahead': {
      camera: { position: [0, 7, 15], target: [0, 1, 0] },
      highlight: ['clients'],
      keyTerm: 'Hard to change later',
      description:
        'The camera pulls back. The tidy front door is back, and many more phones now queue along the paths. Every client depends on the door staying where it is, so it pays to design it well first.',
    },
  },
  hotspots: [
    {
      id: 'door',
      label: 'The front door',
      explanation: 'The ordering API: the one place every client sends its requests.',
      position: [0, 0.8, -0.9],
    },
    {
      id: 'clients',
      label: 'The clients',
      explanation: 'The till, the kitchen screen and the delivery app: programs that send requests.',
      position: [0, 0.8, 2],
    },
  ],
});
