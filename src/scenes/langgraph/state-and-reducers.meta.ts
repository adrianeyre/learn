import { defineSceneMeta } from '../../lib/scene/types';

/**
 * LangGraph · State & Reducers — Scene data (no Three.js): per-Step camera and descriptions, and the static fallback
 * picture.
 */
export default defineSceneMeta({
  title:
    'State moving through a graph as three nodes in a row in front of one shared board: each node hands over a partial update, and a reducer joins it to what is already on the board',
  fallback: {
    image: '/scenes/langgraph-state-and-reducers.svg',
    alt: 'A diagram titled "State moving through a graph". Along the top, three purple boxes are joined by arrows: "add_food", "add_drink" and "add_up". Below each, an arrow labelled with a partial update points down into a wide state board: "items: [toastie]", "items: [flat white]" and "total: £8.70". Between the arrows and the board is a red bar, "reducer on items: old + new". The state board has three snapshots, from left to right: after add_food, the items are toastie; after add_drink, toastie and flat white; after add_up, toastie and flat white, with the total £8.70. A dashed box beside it reads "No reducer? The flat white would replace the toastie". A caption at the bottom reads "Each node returns only what changed, and the reducer decides how to join it to what is already there."',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.4, -0.4] },
    description:
      'Three purple nodes stand in a row at the front: add_food, add_drink and add_up. Behind them is one long, empty board, the state, which all three can read.',
  },
  steps: {
    'state-is-shared': {
      camera: { position: [-2.5, 5, 8.5], target: [-1.6, 0.4, -0.4] },
      highlight: ['add-food', 'board', 'toastie'],
      keyTerm: 'Partial update',
      description:
        'The first node, add_food, hands in one orange block, the cheese toastie, and it lands on the shared board. The node didn’t send the whole state, only the part that changed.',
    },
    'overwrite-or-combine': {
      camera: { position: [0, 5.5, 9], target: [0, 0.4, -0.6] },
      highlight: ['add-drink', 'reducer', 'toastie', 'coffee'],
      keyTerm: 'Reducer',
      description:
        'The second node, add_drink, hands in a teal block, the flat white. It passes through a pink gate, the reducer, which sets it down beside the toastie. Without the gate, the flat white would take the toastie’s place.',
    },
    'messages-state': {
      camera: { position: [2, 4.6, 8], target: [0.6, 0.6, -1.2] },
      highlight: ['messages'],
      keyTerm: 'add_messages',
      description:
        'The board now holds a conversation, three slabs in a stack. New messages go on top. One slab is yellow: a corrected message with the same id has replaced the old one, in the same place.',
    },
    'input-output-private': {
      camera: { position: [0, 6.2, 10], target: [0, 0.4, -0.4] },
      highlight: ['input', 'output', 'private'],
      keyTerm: 'Private state',
      description:
        'An orange slab at the left end is what the caller sends in, and a teal slab at the right end is what comes back. In the middle of the board, a see-through box holds the pence: every node can use it, but it never leaves the graph.',
    },
  },
  hotspots: [],
});
