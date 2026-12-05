import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Retrieval-Augmented Generation (RAG) · Embeddings & Vector Search — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. The café's 28 chunks start as a flat list, then rise into a room
 * where each sits by its meaning, in neighbourhoods: nuts and allergies, milk, coffee, lunch, visiting. A question is
 * one more point in the room, and its 3 nearest chunks light up. For the orange cake question, the brownie lights up
 * first.
 */
export default defineSceneMeta({
  title:
    "The café's 28 chunks as points in a room, grouped by meaning; a question is one more point, and its three nearest chunks light up",
  fallback: {
    image: '/scenes/retrieval-augmented-generation-embeddings-and-vector-search.svg',
    alt: 'A map of the café\'s chunks as dots, grouped by meaning into five labelled neighbourhoods: nuts and allergies, milk, coffee and drinks, lunch, and visiting the café. A yellow star, the question "Is the gluten-free orange cake safe for a nut allergy?", sits in the nuts and allergies neighbourhood. Dashed lines join it to its three nearest chunks, labelled with their cosine similarity: 1st, chocolate brownie, 0.912, in pink, marked "nearest, wrong cake"; 2nd, gluten-free orange cake, 0.868, in teal, marked "the one that answers"; 3rd, the FAQ\'s "Are your bakes nut-free?", 0.758. A small panel shows that "dairy" and "milk" have a cosine similarity of 1, "nut allergy" and "made with hazelnuts" 0.632, and "nut allergy" and "open on Sunday" 0. A caption reads: vector search finds the nearest meaning, and nearest isn\'t always right.',
  },
  initial: {
    camera: { position: [0, 5, 12], target: [0, 1, 0] },
    description: "The café's chunks, about to be laid out on the counter: one block for each of the 28 chunks.",
  },
  steps: {
    'searching-by-meaning': {
      camera: { position: [0, 4, 11], target: [0, 0.3, 0] },
      highlight: ['word-matches', 'question'],
      keyTerm: 'Search by meaning',
      description:
        'The 28 chunks lie in a flat row, like a list. A yellow block, the question about a dairy allergy, waits in front. Word search lights up three chunks that share a word with it, and none of them says what contains milk.',
    },
    'embedding-chunks': {
      camera: { position: [0, 6, 12], target: [0, 1.2, 0] },
      highlight: ['chunks'],
      keyTerm: 'Embedding',
      description:
        'Each chunk is embedded and rises to its place in the room by meaning. Chunks about the same ideas gather together: nuts and allergies at the back left, milk at the front, coffee on the right, lunch and visiting the café further off.',
    },
    'cosine-similarity': {
      camera: { position: [-2, 4, 9], target: [-1.5, 1.2, -0.5] },
      highlight: ['question', 'close', 'far'],
      keyTerm: 'Cosine similarity',
      description:
        'The question "nut allergy" appears among the nut chunks. A chunk about hazelnuts glows close beside it, pointing almost the same way. Far across the room, the opening hours chunk glows too: it points another way entirely, with a cosine similarity of 0.',
    },
    'a-vector-index-by-hand': {
      camera: { position: [0, 4, 9], target: [0, 1, 1.5] },
      highlight: ['question', 'nearest'],
      keyTerm: 'Top-k search',
      description:
        'The dairy question lands in the milk neighbourhood. Its three nearest chunks light up: the fruit scone, the drinks and the butter croissant. None of them says "dairy", but all of them are about milk.',
    },
    'ingest-and-vector-search': {
      camera: { position: [1, 5, 12], target: [0.5, 1, 0] },
      highlight: ['documents', 'question', 'nearest'],
      keyTerm: 'Ingest and query',
      description:
        "On the left, the café's four documents stand like slabs: ingest has chunked and embedded them once, filling the room. A new question, a latte without dairy, lands by the coffee chunks, and the three nearest light up, the menu's coffee chunk first.",
    },
    'nearest-isnt-right': {
      camera: { position: [-2, 3.5, 7], target: [-2, 1.4, -1] },
      highlight: ['question', 'brownie', 'orange-cake'],
      keyTerm: 'Nearest isn’t right',
      description:
        'The orange cake question lands among the nut chunks. The nearest chunk, glowing pink, is the chocolate brownie. The orange cake chunk, in teal, is a little further away, second. Close in meaning is not the same as the right answer.',
    },
    'vector-databases': {
      camera: { position: [0, 8, 14], target: [0, 1.2, 0] },
      highlight: ['question', 'neighbourhood'],
      keyTerm: 'Vector database',
      description:
        "The room fills with many more grey chunks, standing for millions: far too many to compare one by one. Only the question's own neighbourhood lights up. That's approximate nearest-neighbour search: look close by, not everywhere.",
    },
  },
  hotspots: [],
});
