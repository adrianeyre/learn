import { defineSceneMeta } from '../../lib/scene/types';

/**
 * How LLMs Work · Predicting the Next Token — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. A row of teal token blocks spells "Our most popular drink is the", with a pink gap where
 * the next token goes and a violet model behind. Orange bars in front are the candidates' probabilities. A yellow
 * " latte" block joins the sentence and a fresh set of bars rises; a slate stack of training sentences shows where
 * the bars come from; three violet chips turn the top of the list into autocomplete.
 */
export default defineSceneMeta({
  title:
    'A sentence about the café menu grows one token at a time: orange bars show the probability of each candidate next token, the likeliest joins the sentence, and the bars come from counting training text, not from a table of facts',
  fallback: {
    image: '/scenes/how-llms-work-predicting-the-next-token.svg',
    alt: 'A row of six teal token boxes reads "Our", "most", "popular", "drink", "is", "the", followed by a dashed pink box with a question mark, labelled "next token?". Below, four orange probability bars: "latte" 50% (the tallest), "flat" 25%, "cappuccino" 12% and "mocha" 12%. An arrow runs from the "latte" bar up into the empty box. On the left, a slate box labelled "training text" says "4 of 8 sentences went on with latte: counts, not facts". At the bottom, a violet strip labelled "autocomplete" shows "latte | flat | cappuccino".',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 0.6, 0.5] },
    description: 'A row of six teal blocks, one for each token of "Our most popular drink is the", waits on the floor.',
  },
  steps: {
    'the-one-trick': {
      camera: { position: [0, 5, 10], target: [0, 0.6, 0] },
      highlight: ['model', 'gap'],
      keyTerm: 'Next-token prediction',
      description:
        'A violet block, the model, rises behind the six teal tokens of "Our most popular drink is the". A pink gap at the end of the row is the one thing it predicts: the next token.',
    },
    'reading-the-probabilities': {
      camera: { position: [0, 4, 8.5], target: [0, 0.9, 1.6] },
      highlight: ['bars'],
      keyTerm: 'Probabilities',
      description:
        'Four orange bars rise in front, one for each candidate: latte 50%, the tallest, then flat 25%, cappuccino 12% and mocha 12%. Together they make 100%.',
    },
    'one-token-at-a-time': {
      camera: { position: [1, 5, 10], target: [1, 0.6, 0.6] },
      highlight: ['chosen', 'bars'],
      keyTerm: 'Generation',
      description:
        'A yellow "latte" block slides into the gap, and the pink gap moves one place along. The bars change to the next prediction: four equal bars of 25%. Predict, choose, add, repeat.',
    },
    'patterns-not-facts': {
      camera: { position: [-2, 5, 9], target: [-2, 0.6, -0.8] },
      highlight: ['corpus', 'bars'],
      keyTerm: 'Patterns, not facts',
      description:
        'A slate stack of training sentences rises behind the model. Every bar is just a count of what came next in those sentences; there is no table of facts anywhere in the scene.',
    },
    'suggest-the-next-word': {
      camera: { position: [0, 4.5, 9], target: [0, 0.6, 1.8] },
      highlight: ['suggestions'],
      keyTerm: 'Autocomplete',
      description:
        'The sentence is back to "Our most popular drink is the", with its four bars. Three violet chips light up in front of the three tallest bars: latte, flat and cappuccino, the autocomplete suggestions.',
    },
  },
  hotspots: [],
});
