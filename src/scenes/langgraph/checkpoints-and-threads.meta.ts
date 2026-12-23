import { defineSceneMeta } from '../../lib/scene/types';

/**
 * LangGraph · Checkpoints & Threads — Scene data (no Three.js): per-Step camera and descriptions, and the static fallback
 * picture.
 */
export default defineSceneMeta({
  title:
    'A conversation as a line of saved checkpoints, one for each step, with a second conversation in a line of its own beside it, both kept in one file',
  fallback: {
    image: '/scenes/langgraph-checkpoints-and-threads.svg',
    alt: 'A diagram titled "Two threads of checkpoints". The top row, "Thread: sam", is a line of eight teal boxes numbered 1 to 8, joined by arrows. A bracket under boxes 1 to 5 reads "first message", and one under boxes 6 to 8 reads "What’s my name?". An arrow from box 8 leads to the answer "You’re Sam." The second row, "Thread: mei", is a line of three orange boxes numbered 1 to 3, with the answer "You haven’t told me your name yet." Below, a yellow box, "var/cafe.db", holds both threads and is labelled "saved in a file: still here after a restart". A caption at the bottom reads "One checkpoint for each step, and one thread for each conversation."',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.4, 0] },
    description:
      'A long rail runs from left to right, with a single teal block at its left end: the first checkpoint of Sam’s conversation.',
  },
  steps: {
    checkpointers: {
      camera: { position: [-1.6, 5, 8.5], target: [-1.2, 0.4, 0.4] },
      highlight: ['sam'],
      keyTerm: 'Checkpoint',
      description:
        'Sam’s first message has made five teal blocks along the rail: one when it arrived, one when the graph was ready, and one after each of the three steps. Each is a full copy of the state.',
    },
    threads: {
      camera: { position: [0, 6, 9.5], target: [0, 0.4, -0.2] },
      highlight: ['sam', 'mei'],
      keyTerm: 'Thread',
      description:
        'Sam’s second message adds three more blocks to the end of the same line, making eight. Behind it, a second rail holds Mei’s conversation, three orange blocks. The two lines never touch.',
    },
    'which-saver': {
      camera: { position: [0, 4.4, 9.5], target: [0, 0.2, -0.2] },
      highlight: ['file'],
      keyTerm: 'SqliteSaver',
      description:
        'A wide yellow slab, the file var/cafe.db, slides in under both lines. When the program stops, everything standing on the file stays. With InMemorySaver there’s no slab, and all the blocks would go.',
    },
    'look-inside': {
      camera: { position: [4.4, 3.4, 6.5], target: [3.4, 0.7, 0.6] },
      highlight: ['latest'],
      keyTerm: 'get_state',
      description:
        'The camera moves to the last block in Sam’s line, which has been lifted up. It’s the latest checkpoint, the one that get_state reads: everything that’s been said, and what runs next.',
    },
    'what-not-to-save': {
      camera: { position: [1.5, 5, 9], target: [0.6, 0.4, 0.8] },
      highlight: ['secret', 'wall'],
      keyTerm: 'Secrets',
      description:
        'A pink block, a card number, is stopped by a wall in front of Sam’s line. If it got in, there’d be a copy in every checkpoint after it.',
    },
  },
  hotspots: [],
});
