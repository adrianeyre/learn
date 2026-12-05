import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Data Structures & Algorithms · Graphs — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café’s delivery stops as a graph of streets, with breadth-first search spreading out from the café ring by ring, depth-first search diving down one street at a time, and the fastest route lit by Dijkstra’s algorithm',
  fallback: {
    image: '/scenes/data-structures-and-algorithms-graphs.svg',
    alt: 'Two panels. First, "Breadth-first: fewest stops": the delivery map of ten stops and their streets, with minutes on each street. The Café is ring 0; Park, Library and Station are ring 1; Market, School and Hospital ring 2; Riverside ring 3, each ring a different colour. The route Café, Park, Market, Riverside is drawn in bold and labelled "3 streets, 12 minutes". Lighthouse and Old Mill sit across a river, grey, labelled "never reached". Second, "Dijkstra: fastest": the same map with the route Café, Library, School, Hospital, Riverside drawn in bold and labelled "4 streets, 11 minutes".',
  },
  initial: {
    camera: { position: [1, 9, 11], target: [1.5, 0, 0] },
    description: 'The café, an orange block, stands alone on the floor. The delivery map is about to appear around it.',
  },
  steps: {
    'stops-and-streets': {
      camera: { position: [1, 10, 10], target: [1.5, 0, 0] },
      highlight: ['stops'],
      keyTerm: 'Graph',
      description:
        'Ten stops appear, joined by thin grey streets: the nodes and edges of a graph. Streets loop round between the Café, Park, Market and Library. A see-through teal river on the right cuts off the Lighthouse and the Old Mill, joined only to each other.',
    },
    'adjacency-list': {
      camera: { position: [-3, 8, 8], target: [-2, 0, 0] },
      highlight: ['stops', 'streets'],
      keyTerm: 'Adjacency list',
      description:
        'The Café and its three streets light up, to the Park, the Library and the Station: the Café’s entry in the adjacency list, a short list of its neighbours.',
    },
    'breadth-first-search': {
      camera: { position: [0, 11, 9], target: [0.5, 0, 0] },
      highlight: ['rings'],
      keyTerm: 'Breadth-first search',
      description:
        'Breadth-first search spreads out from the café like ripples. The Café turns yellow, the three stops one street away orange, the three two streets away pink, and Riverside, three streets away, purple. The two stops across the river stay grey: never reached.',
    },
    'find-a-route-and-test-it': {
      camera: { position: [0, 9, 9], target: [0, 0, -1.5] },
      highlight: ['stops', 'streets'],
      keyTerm: 'Fewest stops',
      description:
        'The route with the fewest stops glows: Café, Park, Market, Riverside, three streets. Every step is a real street, and no route to Riverside is shorter.',
    },
    'depth-first-search': {
      camera: { position: [2, 10, 10], target: [1.5, 0, 0] },
      highlight: ['stops', 'streets'],
      keyTerm: 'Depth-first search',
      description:
        'Depth-first search dives instead: from the Café down to the Station, along to the Hospital, up to Riverside and across to the Market, all lit, before it comes back for the rest. The Lighthouse and the Old Mill turn pink: they cannot be reached.',
    },
    'fastest-route': {
      camera: { position: [1, 7, 11], target: [1, 1, 0] },
      highlight: ['stops', 'streets', 'times'],
      keyTerm: 'Dijkstra’s algorithm',
      description:
        'A yellow column rises on each stop, as tall as the quickest time to it from the café: short at the Park, tallest at Riverside, 11 minutes. The fastest route glows: Café, Library, School, Hospital, Riverside, more stops but quicker streets.',
    },
    'graphs-everywhere': {
      camera: { position: [1, 12, 13], target: [1.5, 0, 0] },
      highlight: ['river'],
      keyTerm: 'Graphs everywhere',
      description:
        'The whole map again, from above. The same stops-and-streets shape is a sat nav’s roads, a social network’s friendships, and the packages pip installs. The river reminds you that a graph can come in separate pieces.',
    },
  },
  hotspots: [],
});
