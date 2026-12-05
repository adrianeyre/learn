import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Retrieval-Augmented Generation (RAG) · Building the Retrieval Pipeline — Scene data (no Three.js): per-Step camera
 * and descriptions, and the static fallback picture. The café's documents stand on the left and pass through the
 * four ingest steps into the index in the middle; a customer's question stands on the right and passes through the
 * four query steps, which search the same index.
 */
export default defineSceneMeta({
  title:
    "The RAG pipeline as two halves meeting at the index: the café's documents pass through load, chunk, embed and store on the left; a customer's question passes through embed, search, prompt and answer on the right",
  fallback: {
    image: '/scenes/retrieval-augmented-generation-building-the-retrieval-pipeline.svg',
    alt: 'A diagram in three parts, left to right. On the left, under the heading "Ingest: ahead of time, once per change", four documents (allergens.md, menu.md, faq.md and suppliers.md) flow through four violet boxes in a row: Load, Chunk, Embed and Store. The arrow from Store points into a teal box in the middle labelled "Index: 28 chunks, each with a vector and metadata". Beside the index, one chunk is shown up close: id allergens#chocolate-brownie, source allergens.md, heading Chocolate brownie, updated 2026-12-01, audience public. On the right, under the heading "Query: every question", a customer\'s question, "Is the chocolate brownie safe for someone with a nut allergy?", flows through four orange boxes: Embed, Search, Prompt and Answer. Search has a two-way arrow to the index, and returns three chunks. The answer reads: "No. From 1 December the chocolate brownie is made with hazelnuts." A dashed line joins the two Embed boxes, labelled "the same embedding model: practice-embed-1".',
  },
  initial: {
    camera: { position: [0, 7, 13], target: [0, 0.5, 0] },
    description:
      "An empty counter. On the left stand the café's four documents. In the middle is an empty platform where the index will go.",
  },
  steps: {
    'two-halves': {
      camera: { position: [0, 7, 13], target: [0, 0.5, 0] },
      highlight: ['index'],
      keyTerm: 'Two halves',
      description:
        "Left: the documents and four violet ingest boxes. Middle: the index, a grid of 28 teal chunks. Right: a customer's orange question and four orange query boxes. Both halves lead to the index, which glows: it's where they meet.",
    },
    'ingest-steps': {
      camera: { position: [-3.5, 4.5, 8], target: [-3, 0.4, 0] },
      highlight: ['documents', 'ingest'],
      keyTerm: 'Load, chunk, embed, store',
      description:
        'The camera moves to the left half. The four documents and the four violet ingest boxes glow in turn: load the documents, chunk them, embed every chunk, store them in the index. This runs ahead of time, before anyone asks.',
    },
    'chunk-metadata': {
      camera: { position: [0, 3.5, 4.5], target: [0, 0.3, 0] },
      highlight: ['tags'],
      keyTerm: 'Metadata',
      description:
        "A close look at the index. Each of the 28 chunks now carries a small label on top: its source, heading, date and audience. Twenty-four labels are yellow, for public chunks; the four supplier chunks' labels are pink, for staff only.",
    },
    'query-steps': {
      camera: { position: [3.5, 4.5, 8], target: [3, 0.4, 0] },
      highlight: ['question', 'query', 'found'],
      keyTerm: 'Embed, search, prompt, answer',
      description:
        "The camera moves to the right half. The customer's question passes through the four orange query boxes: embed it, search the index, build the prompt, get the answer. Three chunks lift out of the index, the nearest to the question, and a yellow answer appears beside the customer.",
    },
    'same-model-both-sides': {
      camera: { position: [0, 6, 10], target: [0, 0.4, 0] },
      highlight: ['embed-ingest', 'embed-query', 'same-model'],
      keyTerm: 'Same embedding model',
      description:
        'The two Embed boxes, one in each half, glow, and a yellow bar joins them across the index: chunks and questions must be embedded by the same model, practice-embed-1, or search compares numbers that mean different things.',
    },
    'when-documents-change': {
      camera: { position: [-2, 6, 11], target: [-1.5, 0.4, 0] },
      highlight: ['changed-document', 'ingest', 'index'],
      keyTerm: 'Ingest again',
      description:
        'The allergen sheet turns pink: it has changed. The four ingest boxes glow again, carrying the change into the index. The query half waits unchanged on the right: it only ever reads the index.',
    },
  },
  hotspots: [],
});
