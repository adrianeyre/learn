import { defineSceneMeta } from '../../lib/scene/types';

/**
 * API Design · Pagination, Filtering & Sorting — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A morning of orders laid out in a long row, sliced into pages, with a cursor marker moving through it',
  fallback: {
    image: '/scenes/api-design-pagination-filtering-and-sorting.svg',
    alt: 'Three panels. First, offset: a row of order cards, newest on the left, with a new pink order added at the front; two frames mark page 1 and page 2 by position, and order 19 sits in both, marked "seen twice". Second, cursor: the same row with an orange flag just after order 19, and the page 2 frame starts at the flag, covering orders 18 to 14; nothing is repeated. Third, filtered: only Sam Okafor\'s collected orders are left, oldest first, in three pages of three, and the last page ends with a stop block marked "next: null".',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 0.3, 0] },
    description:
      'A morning of 23 orders lies in a long row of purple cards, newest on the left. Above it hangs a grey box: one client asking for the list.',
  },
  steps: {
    'one-long-list': {
      camera: { position: [0, 6, 11], target: [0, 0.3, 0] },
      highlight: ['all-orders'],
      keyTerm: 'One long list',
      description:
        'One big glass frame closes round every card at once: the whole list in a single answer. With three orders that is fine. With thousands, it is slow for the server and the client.',
    },
    'offset-pagination': {
      camera: { position: [-2, 5, 9], target: [-2.4, 0.3, 0] },
      highlight: ['repeated', 'new-order'],
      keyTerm: 'Offset',
      description:
        'Two frames mark page 1 and page 2 by position: the first five places, then the next five. A new pink order arrives at the front and every card moves along one place, so order 19 slides into page 2 and is seen twice.',
    },
    'cursor-pagination': {
      camera: { position: [-2, 5, 9], target: [-2.4, 0.3, 0] },
      highlight: ['cursor'],
      keyTerm: 'Cursor',
      description:
        'An orange flag, the cursor, stands just after order 19, meaning "carry on after this one". The page 2 frame starts at the flag, not at a count of places, so it covers orders 18 to 14 even though a new order arrived.',
    },
    'page-through-orders': {
      camera: { position: [0, 6, 11], target: [0, 0.3, 0] },
      highlight: ['cursor', 'next-page'],
      keyTerm: 'Next link',
      description:
        'The row splits into pages of five with gaps between them. The cursor flag moves on to the end of page 2, and the next page lights up: following the next link carries on from exactly where you stopped.',
    },
    'filter-and-sort': {
      camera: { position: [0, 5.5, 9.5], target: [0, 0.3, 0.5] },
      highlight: ['filtered', 'end'],
      keyTerm: 'Filter and sort',
      description:
        'Every order except Sam Okafor’s collected ones sinks out of sight. The nine that are left turn teal and line up oldest first, in three pages of three. After the last page stands a stop block: next is null.',
    },
  },
  hotspots: [
    {
      id: 'cursor',
      label: 'The cursor',
      explanation: 'An opaque token meaning "carry on after this order". Clients pass it back exactly as given.',
      position: [-2.6, 1.2, 0],
    },
  ],
});
