import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SQL & PostgreSQL · Filtering, Sorting & Limiting — Scene data (no Three.js): per-Step camera and descriptions and
 * the static fallback picture. Ten menu items stand in a row as bars (height is price; violet coffee, teal tea, pink
 * cakes). Each Step keeps some of them (WHERE), sorts them (ORDER BY) or frames a page of them (LIMIT and OFFSET).
 * Five stations along the back are the clauses, lit in the order PostgreSQL works them out.
 */
export default defineSceneMeta({
  title:
    'Ten menu items as bars of different heights, filtered by WHERE, sorted by ORDER BY and cut to a page by LIMIT and OFFSET',
  fallback: {
    image: '/scenes/sql-and-postgresql-filtering-sorting-limiting.svg',
    alt: "A production line from left to right with four stations: FROM menu_items, WHERE category = 'coffee', ORDER BY price DESC and LIMIT 3. At FROM, ten bars stand in a row, one for each menu item, their heights showing price: coffees in violet, teas in teal and cakes in pink. At WHERE category = 'coffee', only the five violet bars go through. At ORDER BY price DESC they are lined up from tallest to shortest. At LIMIT 3, a frame holds the three tallest. A line underneath says PostgreSQL works out FROM, then WHERE, then SELECT, then ORDER BY, then OFFSET and LIMIT. Notes read: AND before OR, so add brackets; BETWEEN includes both ends; LIKE '%latte%' matches a pattern; IS NULL, never = NULL; without ORDER BY there is no promised order.",
  },
  initial: {
    camera: { position: [0, 6, 9], target: [0, 0.6, 0] },
    description:
      'Ten menu items stand in a row as bars: the taller the bar, the higher the price. Coffees are violet, teas teal and cakes pink. Five grey stations wait along the back.',
  },
  steps: {
    where: {
      camera: { position: [0, 6, 9], target: [0, 0.6, 0] },
      highlight: ['kept', 'station-where'],
      keyTerm: 'WHERE',
      description:
        "WHERE category = 'coffee' tests every bar. The five violet coffees stay standing and the rest sink out of the answer. The table itself keeps all ten.",
    },
    'and-or-not': {
      camera: { position: [0, 6, 9], target: [0, 0.6, 0] },
      highlight: ['kept', 'station-where'],
      keyTerm: 'AND, OR and brackets',
      description:
        "(category = 'tea' OR category = 'cakes') AND price < 3.30 keeps only the short teal and pink bars. The tall teal chai latte sinks: with brackets, the price test applies to teas too.",
    },
    'in-and-between': {
      camera: { position: [0, 5, 8], target: [0, 1, 0] },
      highlight: ['range'],
      keyTerm: 'IN and BETWEEN',
      description:
        'Two yellow rails mark a price range, 3.20 to 3.40. BETWEEN keeps every bar whose top falls between the rails, including the ones exactly level with either rail.',
    },
    like: {
      camera: { position: [0, 6, 9], target: [0, 0.6, 0] },
      highlight: ['kept'],
      keyTerm: 'LIKE',
      description:
        "LIKE '%latte%' keeps the bars whose names contain latte, whatever comes before or after it. Each one carries a small yellow tag: the part of the name that matched.",
    },
    'is-null': {
      camera: { position: [0, 6, 9], target: [0, 0.6, 0] },
      highlight: ['null-slots'],
      keyTerm: 'IS NULL',
      description:
        'Each bar carries a cap, a value, except two with an empty glass slot: NULL. = NULL keeps neither of them; IS NULL keeps exactly those two.',
    },
    'order-by': {
      camera: { position: [0, 6, 9], target: [0, 0.6, 0] },
      highlight: ['kept', 'station-order'],
      keyTerm: 'ORDER BY',
      description:
        'ORDER BY price lines all ten bars up from shortest to tallest. Without ORDER BY they came in no promised order.',
    },
    'limit-offset': {
      camera: { position: [0, 6, 9], target: [0, 0.6, 0] },
      highlight: ['window', 'station-limit'],
      keyTerm: 'LIMIT and OFFSET',
      description:
        'A frame slides along the sorted bars. OFFSET 5 skips the first five, and LIMIT 5 holds the next five: page 2. The bars outside the frame fade.',
    },
    'clause-order': {
      camera: { position: [0, 6.5, 9.5], target: [0, 0.6, -0.5] },
      highlight: ['stations', 'window'],
      keyTerm: 'The order it runs',
      description:
        'The five stations light up from left to right: FROM, WHERE, SELECT, ORDER BY, then OFFSET and LIMIT. The coffees are filtered, sorted dearest first, and the frame holds the top three.',
    },
  },
  hotspots: [],
});
