import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SQL & PostgreSQL · JSONB & Full-Text Search — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. On the left, menu rows each carry a teal JSONB document that opens into key blocks and
 * is found through a GIN index; on the right, a description passes through a sieve into word blocks (a tsvector)
 * that a violet search (a tsquery) is matched against, then ranked.
 */
export default defineSceneMeta({
  title:
    'Menu rows carrying JSONB documents found through a GIN index, and a description sieved into words that a search is matched against and ranked',
  fallback: {
    image: '/scenes/sql-and-postgresql-jsonb-full-text-search.svg',
    alt: "Two halves. On the left, JSONB: five menu_items rows, each with a details document beside it. One document is opened up into its keys: allergens, vegan, calories and caffeine_mg, with -> calories giving 290 as jsonb and ->> calories giving '290' as text. The two vegan rows are lit, found by details @> '{\"vegan\": true}', and a GIN index of keys and values (vegan = true, milk = oat, syrup = lavender) points straight at the rows that contain them. On the right, full-text search: the Latte's description, 'Espresso with plenty of steamed milk and a little foam on top', passes through to_tsvector into the words espresso, plenti, steam, milk, littl, foam and top, with the stop words dropped. A search, steamed milk -chocolate, passes through websearch_to_tsquery into 'steam' & 'milk' & !'chocol', and @@ matches the two. Below, a generated search column with its own GIN index feeds a search for chocolate milk, and its three results are ranked by ts_rank: Hot chocolate first, then Mocha, then Cappuccino.",
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.4, 0.4] },
    description:
      "The café's menu_items table stands on the left as a stack of rows. The right side is empty, waiting for the menu's descriptions.",
  },
  steps: {
    'why-jsonb': {
      camera: { position: [-3, 5, 8.5], target: [-3, 0.6, 0] },
      highlight: ['documents'],
      keyTerm: 'jsonb',
      description:
        'A small teal block, a JSON document, appears beside every row: the details column. Rows hold different keys, so the blocks are different heights.',
    },
    'read-jsonb': {
      camera: { position: [-2.5, 4.5, 7], target: [-2.2, 0.9, 0] },
      highlight: ['keys'],
      keyTerm: '-> and ->>',
      description:
        "The Mocha's document opens into a column of key blocks: allergens, vegan, calories and caffeine_mg. The calories block lifts out: -> keeps it as jsonb, ->> turns it into text.",
    },
    'filter-jsonb': {
      camera: { position: [-3, 5, 8.5], target: [-3, 0.6, 0] },
      highlight: ['matches'],
      keyTerm: '@> and ?',
      description:
        'A yellow template, {"vegan": true}, slides past the documents. The rows whose documents contain it light up; the others stay dark.',
    },
    'change-jsonb': {
      camera: { position: [-2.5, 4.5, 7.5], target: [-2.5, 0.8, 0] },
      highlight: ['new-key'],
      keyTerm: '|| jsonb_set and -',
      description:
        'A pink key block drops onto one document, merged in with ||. The rest of the document stays as it was.',
    },
    'index-jsonb': {
      camera: { position: [-1.5, 6, 9], target: [-1.5, 0.4, 0] },
      highlight: ['gin'],
      keyTerm: 'GIN index',
      description:
        'A column of slate tiles rises in front of the rows: a GIN index, one tile for each key and value. A search looks up one tile and goes straight to the rows it lists, instead of opening every document.',
    },
    tsvector: {
      camera: { position: [3, 5, 8.5], target: [3, 0.6, 0] },
      highlight: ['lexemes'],
      keyTerm: 'tsvector',
      description:
        "On the right, a long white block, the Latte's description, passes down through a sieve. Only the important words come out, trimmed to their roots, as a row of orange word blocks: a tsvector. The small words fall away.",
    },
    tsquery: {
      camera: { position: [3, 5, 8.5], target: [3, 0.6, 0.6] },
      highlight: ['query', 'matched-words'],
      keyTerm: 'tsquery and @@',
      description:
        'A violet search block passes through the same sieve and comes out as steam and milk. Laid over the word row with @@, the two matching word blocks light up.',
    },
    'search-index-rank': {
      camera: { position: [1.5, 6, 10], target: [1.5, 0.4, 0.8] },
      highlight: ['ranking'],
      keyTerm: 'ts_rank',
      description:
        'The word row is stored beside the menu as a search column with a GIN index of its own. Three matching items line up as a podium, tallest first: the best match by ts_rank.',
    },
  },
  hotspots: [],
});
