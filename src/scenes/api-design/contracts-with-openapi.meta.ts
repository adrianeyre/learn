import { defineSceneMeta } from '../../lib/scene/types';

/**
 * API Design · Contracts with OpenAPI — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title: "An OpenAPI blueprint between the café's API and its clients, with both sides checked against it",
  fallback: {
    image: '/scenes/api-design-contracts-with-openapi.svg',
    alt: 'Three panels. First, "The contract": a purple block labelled API, the café\'s API, on the left, three client blocks labelled Till, Kitchen screen and Delivery app on the right, and a blue blueprint sheet labelled openapi.json between them, listing paths and schemas. Second, "Contract test": the API is checked against the published blueprint, and a tick says every promise is kept. Third, "Breaking change": the API now sends Money.amount as a number, a cross marks the mismatch, and the note reads Money.amount changed from string to number.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.8, 0] },
    description:
      "On the left, a purple block: the café's API. On the right, three smaller blocks: the till, the kitchen screen and the delivery app. Between them, the floor is empty.",
  },
  steps: {
    'what-a-contract-is': {
      camera: { position: [0, 6, 10], target: [0, 0.8, 0] },
      highlight: ['blueprint'],
      keyTerm: 'Contract',
      description:
        'A flat blue blueprint rises between the API and its clients. It is the contract: the promise of URLs, methods, shapes and types that every client builds on.',
    },
    'read-the-openapi-document': {
      camera: { position: [0, 4.5, 4.5], target: [0, 1, 0] },
      highlight: ['paths', 'schemas'],
      keyTerm: 'OpenAPI',
      description:
        'Close up on the blueprint. Its top half lists the paths, one bar for each URL. Its bottom half holds the schemas, one tile for each shape such as Money and Order. The API wrote it, and the /docs page draws from it.',
    },
    'publish-the-contract': {
      camera: { position: [-2, 5, 8], target: [-1, 0.8, 0] },
      highlight: ['published', 'check'],
      keyTerm: 'Contract test',
      description:
        'A copy of the blueprint is pinned in a frame: the published contract. A bar of light runs from the API to it, the contract test, and a tick rises above it: every promise is kept.',
    },
    'catch-a-breaking-change': {
      camera: { position: [-3, 4.5, 6], target: [-2, 1, 0] },
      highlight: ['money', 'cross'],
      keyTerm: 'Breaking change',
      description:
        "The API's Money piece changes shape and no longer matches the Money tile on the blueprint. The tick drops away and a cross rises in its place: Money.amount changed from string to number.",
    },
    'contract-first-or-code-first': {
      camera: { position: [0, 7, 10], target: [0, 1, 0] },
      highlight: ['blueprint', 'api', 'clients'],
      keyTerm: 'Contract-first',
      description:
        'The Money piece fits again, and the blueprint lifts above both sides. In contract-first design it comes first, and the API and its clients are both built and checked against it.',
    },
  },
  hotspots: [],
});
