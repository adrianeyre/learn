import { defineSceneMeta } from '../../lib/scene/types';

/**
 * How LLMs Work · Context Windows — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A long, see-through slate tray is the Practice Model's 512-token window. Blocks inside it, each
 * as wide as its token count, are what the model sees: a violet system prompt, teal messages, two orange allergy
 * messages, a yellow document and a pink space kept free for the reply. As the chat grows past the edge, the oldest
 * blocks fall out onto the floor in front; then a summary, retrieval and a pinned fact bring the allergy back.
 */
export default defineSceneMeta({
  title:
    'A context window filling with a system prompt, messages and a document, then the oldest messages, including a nut allergy, falling out until summarising, retrieving or pinning the fact keeps it',
  fallback: {
    image: '/scenes/how-llms-work-context-windows.svg',
    alt: 'A long slate tray labelled "context window: 512 tokens". Inside it, from the left: a violet block "system prompt", then a row of teal message blocks, and at the right end a pink space "100 tokens kept for the reply". Two orange blocks labelled "nut allergy" have fallen out of the left of the tray onto the floor below, with four teal blocks, under the label "trimmed: the oldest 6 messages". An arrow from the tray points to a speech bubble: "I\'d recommend the carrot cake, with walnuts". Below, three small panels compare the fixes: "summarise: a short note keeps the allergy", "retrieve: brings back the allergy, and the soup", and "pin it: the app adds the allergy to every call".',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 0.5, 0] },
    description:
      'A long, empty, see-through slate tray: the Practice Model’s context window, which holds 512 tokens at once.',
  },
  steps: {
    'what-the-model-sees': {
      camera: { position: [0, 6, 11], target: [0, 0.5, 0] },
      highlight: ['system', 'document', 'messages', 'reply'],
      keyTerm: 'Context window',
      description:
        'One call fills the tray: a violet system prompt, a yellow document, a teal question and a pink space for the reply. Each block is as wide as its tokens.',
    },
    'a-long-conversation': {
      camera: { position: [1.5, 7, 13], target: [1.5, 0.5, 0] },
      highlight: ['messages', 'allergy'],
      keyTerm: 'The whole conversation',
      description:
        'The document goes and the café’s long chat is sent instead, message after message. The two orange blocks at the start are the nut allergy.',
    },
    'past-the-limit': {
      camera: { position: [4, 6, 10], target: [4, 0.5, 0] },
      highlight: ['overflow', 'reply'],
      keyTerm: 'Past the limit',
      description:
        'The chat is 575 tokens, plus 100 for the reply. The last blocks and the pink reply space stick out past the end of the 512-token tray, so the model refuses.',
    },
    trimming: {
      camera: { position: [-1, 6, 11], target: [-1, 0.3, 0.8] },
      highlight: ['allergy', 'dropped'],
      keyTerm: 'Trimming',
      description:
        'The six oldest messages fall out of the tray onto the floor, the orange allergy first, and the rest slide left until they fit. The model never sees the allergy.',
    },
    summarising: {
      camera: { position: [-1, 6, 11], target: [-1, 0.3, 0.8] },
      highlight: ['summary'],
      keyTerm: 'Summarising',
      description:
        'A short orange summary block, “The customer has a nut allergy…”, takes the place of the dropped messages, just after the system prompt. One more message falls out to make room.',
    },
    retrieving: {
      camera: { position: [-1, 6, 11], target: [-1, 0.3, 0.8] },
      highlight: ['allergy', 'soup'],
      keyTerm: 'Retrieving',
      description:
        'Two dropped messages rise back into the tray: the orange allergy, and a teal message about the soup, which only sounded like the question about cake.',
    },
    'choosing-a-strategy': {
      camera: { position: [0, 7, 12], target: [0, 0.5, 0] },
      highlight: ['pinned', 'system'],
      keyTerm: 'Pin what matters',
      description:
        'The app keeps the allergy outside the chat and pins a small orange fact next to the system prompt on every call. However the chat is trimmed, it stays in the window.',
    },
  },
  hotspots: [],
});
