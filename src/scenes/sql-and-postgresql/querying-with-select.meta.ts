import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SQL & PostgreSQL · Querying with SELECT — Scene data (no Three.js): per-Step camera and descriptions and the static
 * fallback picture. The café's suppliers table stands on the left as a grid of blocks (one colour per column, dark
 * headings at the back); the answer a SELECT builds appears on the right, changing shape Step by Step.
 */
export default defineSceneMeta({
  title:
    'A table of blocks on the left and the answer a SELECT builds from it on the right: chosen columns, renamed headings, a worked-out column, NULL spreading, and repeats removed with DISTINCT',
  fallback: {
    image: '/scenes/sql-and-postgresql-querying-with-select.svg',
    alt: "On the left, the suppliers table: headings supplier_id, name, email, phone and city above seven rows, with two phone cells empty (NULL). An arrow labelled SELECT name AS supplier, city AS based_in, 'Call ' || phone AS how_to_reach FROM suppliers points to the answer on the right: three columns headed supplier, based_in and how_to_reach. The how_to_reach cells read Call and a number, except two that are empty, because joining text to NULL gives NULL. Below, a second arrow labelled SELECT DISTINCT category FROM menu_items turns a column of 30 categories with repeats into 7 categories, each once. A note reads: SELECT only reads; the table never changes.",
  },
  initial: {
    camera: { position: [0, 7, 8.5], target: [0, 0.2, 0] },
    description:
      "The café's suppliers table stands on the left: a grid of blocks, one colour for each column, with dark headings at the back. The right-hand side is empty, waiting for an answer.",
  },
  steps: {
    'what-select-does': {
      camera: { position: [0, 7, 8.5], target: [0, 0.2, 0] },
      highlight: ['answer'],
      keyTerm: 'SELECT … FROM',
      description:
        'SELECT * FROM suppliers copies every column of every row into a new answer on the right. The table on the left stays exactly as it was: SELECT only reads.',
    },
    'choose-columns': {
      camera: { position: [0.5, 6.5, 8], target: [0.5, 0.2, 0] },
      highlight: ['chosen-columns'],
      keyTerm: 'Choosing columns',
      description:
        'Only two columns light up in the table, name and city, and the answer shrinks to just those two, in the order they were listed after SELECT.',
    },
    aliases: {
      camera: { position: [2, 5.5, 6.5], target: [2, 0.2, -0.5] },
      highlight: ['answer-headings'],
      keyTerm: 'AS (aliases)',
      description:
        "The answer's headings turn yellow: AS has given them new names, supplier and based_in. The table's own column names don't change.",
    },
    expressions: {
      camera: { position: [2, 5.5, 6.5], target: [2, 0.2, 0] },
      highlight: ['expression-column'],
      keyTerm: 'Expressions',
      description:
        "A new pink column grows on the end of the answer. It is worked out for every row, like quantity - reorder_level, and isn't stored anywhere in the table.",
    },
    'text-and-null': {
      camera: { position: [0, 6, 7.5], target: [0, 0.2, 0] },
      highlight: ['null-cells'],
      keyTerm: 'NULL spreads',
      description:
        "Two cells in the table's phone column are empty: NULL. The matching cells in the worked-out column vanish too, because joining text to NULL gives NULL. coalesce would fill the gaps.",
    },
    distinct: {
      camera: { position: [1, 6.5, 8], target: [1, 0.2, 0] },
      highlight: ['distinct'],
      keyTerm: 'DISTINCT',
      description:
        'A column with repeated colours drops through DISTINCT: seven blocks with only three different colours come out as three blocks, one of each.',
    },
    'readable-answers': {
      camera: { position: [2, 6, 7], target: [2, 0.2, 0] },
      highlight: ['records'],
      keyTerm: 'Expanded display (\\x)',
      description:
        "With psql's \\x, each row of the answer turns on its side into a record, one column per line, so wide rows are easy to read. Only the display changes, never the data.",
    },
  },
  hotspots: [],
});
