import { defineSceneMeta } from '../../lib/scene/types';

/**
 * LangGraph · Subgraphs & Multi-Agent Teams — Scene data (no Three.js): per-Step camera and descriptions, and the static fallback
 * picture.
 */
export default defineSceneMeta({
  title:
    'A supervisor handing jobs to a bookings desk and an orders desk, each a small graph with its own tools, and getting a short report back from each',
  fallback: {
    image: '/scenes/langgraph-subgraphs-and-multi-agent-teams.svg',
    alt: 'A diagram titled "A supervisor and two desks". At the top, a white box, "Priya: book a table for 4 and order 4 teas", points down to a purple box in the middle, "Supervisor: decides who does what". An arrow labelled "1. job: book a table" leads down and left to a teal box, "Bookings desk", which holds find_table and book_table. An arrow labelled "2. report: T4 is booked" leads back up. On the right, an arrow labelled "3. job: order 4 teas" leads down to an orange box, "Orders desk", which holds place_order, and an arrow labelled "4. report: teas ordered" leads back. An arrow labelled "5. answer" leads right from the supervisor to a white box, "All done, Priya". A bar at the bottom compares the cost: "Team: 8 model calls. One agent: 4 model calls."',
  },
  initial: {
    camera: { position: [0, 6.4, 10], target: [0, 0.5, 0] },
    description:
      'A purple block, the supervisor, stands at the front. Behind it are two see-through boxes, one for each desk: bookings on the left and orders on the right.',
  },
  steps: {
    subgraphs: {
      camera: { position: [-3.4, 4.4, 7], target: [-2.6, 0.5, -1.2] },
      highlight: ['bookings'],
      keyTerm: 'Subgraph',
      description:
        'The camera moves to the bookings desk. Inside the see-through box is a whole small graph, a model and two tools. From outside, it’s a single node.',
    },
    wrapper: {
      camera: { position: [3.4, 4.4, 7], target: [2.6, 0.5, -1] },
      highlight: ['wrapper', 'orders'],
      keyTerm: 'Wrapper node',
      description:
        'At the orders desk, a pink gate stands in front of the box: the wrapper. It turns the team’s job into the messages this agent understands, and its answer into a report.',
    },
    'saving-and-streaming': {
      camera: { position: [0, 5, 10], target: [0, 0.2, 0] },
      highlight: ['base'],
      keyTerm: 'One checkpointer',
      description:
        'A wide slab now lies under the supervisor and both desks. It’s the outer graph’s checkpointer. One is enough: a pause inside a desk pauses the whole team.',
    },
    supervisor: {
      camera: { position: [0, 6.4, 9], target: [0, 0.5, 0] },
      highlight: ['supervisor', 'job', 'report'],
      keyTerm: 'Handoff',
      description:
        'The supervisor hands a yellow job to the bookings desk on the left. From the orders desk on the right, a teal report is on its way back. Every job goes out from the supervisor, and every report returns to it.',
    },
    cost: {
      camera: { position: [0, 4.6, 10], target: [0, 0.8, 1] },
      highlight: ['team-calls', 'agent-calls'],
      keyTerm: 'Model calls',
      description:
        'Two stacks of yellow slabs stand at the front, one slab for each model call. The team’s stack on the left is eight high, and the single agent’s on the right only four, for the same result.',
    },
  },
  hotspots: [],
});
