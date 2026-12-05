import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Software Architecture Styles · Recording Decisions: ADRs & C4 Diagrams — Scene data (no Three.js): per-Step camera
 * and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café drawn at C4's zoom levels, from one box with people around it, to its containers, to the components inside one service, with an ADR pinned to the Loyalty service",
  fallback: {
    image: '/scenes/software-architecture-styles-recording-decisions-adrs-and-c4-diagrams.svg',
    alt: 'Three panels. First, labelled Context: one big violet box, the Learn Café ordering app, with a barista, a customer and a café manager on the left and SupplyCo, an external system, on the right. Second, labelled Containers: the big box is see-through, showing the router, cafe, loyalty and stock services in a row, each with an arrow down to its own database: cafe.db, loyalty.db and stock.db. A yellow note labelled ADR 0002 is pinned to the loyalty service. Third, labelled Components: zoomed into the cafe service, which is see-through, showing its Ordering and Supplies modules, with web.py and database.py beneath them.',
  },
  initial: {
    camera: { position: [0, 4, 12], target: [0, 1, 0] },
    description:
      'The Learn Café ordering app stands as one big violet box. Small figures stand around it: the people who use it, and SupplyCo, the company that delivers milk and coffee.',
  },
  steps: {
    'why-record-decisions': {
      camera: { position: [0, 4, 12], target: [0, 1, 0] },
      highlight: ['system'],
      keyTerm: 'Hidden decisions',
      description:
        "The café's app is one solid box. Every decision made in this Course is inside it, but from the outside you can't see any of them, or why they were made.",
    },
    'write-an-adr': {
      camera: { position: [2.5, 3, 8], target: [1.4, 0.9, 0.3] },
      highlight: ['adr', 'loyalty'],
      keyTerm: 'ADR',
      description:
        'The box turns see-through, showing the services inside. A yellow note is pinned to the teal Loyalty service: ADR 0002, the record of why Loyalty was split into a service of its own.',
    },
    'compare-and-supersede': {
      camera: { position: [2.5, 2.6, 6.5], target: [1.4, 1.1, 0.8] },
      highlight: ['adr'],
      keyTerm: 'Never deleted',
      description:
        'The camera moves close to the yellow note. It stays pinned where it is: an ADR is never taken down. If the decision changed, a new note would be pinned beside it, saying it supersedes this one.',
    },
    'c4-zoom-levels': {
      camera: { position: [0, 4.5, 12], target: [0, 1, 0] },
      highlight: ['system', 'people'],
      keyTerm: 'System context',
      description:
        "Zoomed out to C4's first level, the system context: the whole app is one solid box again. The barista, the customer and the café manager light up around it, with SupplyCo off to one side.",
    },
    'draw-the-cafe': {
      camera: { position: [0, 3.6, 9.5], target: [0.2, 0.7, 0] },
      highlight: ['containers', 'databases', 'components'],
      keyTerm: 'Containers',
      description:
        'Zoomed in one level, to the containers: the box is see-through again. The router, cafe, loyalty and stock services light up in a row, and behind them their three databases, one each. Inside the cafe service, its Ordering and Supplies modules show through: the components, one level further in.',
    },
  },
  hotspots: [
    {
      id: 'loyalty',
      label: 'The Loyalty service',
      explanation: 'A container: a Python process on port 8002, with an ADR pinned to it.',
      position: [1.4, 0.55, 0.6],
    },
    {
      id: 'cafe',
      label: 'The cafe service',
      explanation: 'A container whose components are the Ordering and Supplies modules.',
      position: [-0.6, 0.8, 0.6],
    },
  ],
});
