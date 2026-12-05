import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Concurrency & Async · Race Conditions — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. Two orange baristas, Ana and Ben, stand either side of one teal milk count. Each copies the count
 * onto a yellow notepad (read), pours, and writes the copy back (write), so one pink update is lost. Two more
 * baristas join for the Saturday rush, a violet test catches the bug, and a slate database shows the same race.
 */
export default defineSceneMeta({
  title:
    'Two baristas read the same milk count, each writes back its own copy, and one update is lost; a test catches it, and a database has the same bug',
  fallback: {
    image: '/scenes/concurrency-and-async-race-conditions.svg',
    alt: 'A teal milk count in the middle shows "19". To its left, an orange barista labelled "Ana" holds a yellow notepad reading "read 20, write 19"; to its right, an orange barista labelled "Ben" holds the same notepad, "read 20, write 19". Arrows run from both notepads to the count. A pink tag beside the count says "2 lattes poured, count down by 1: one update lost". Underneath, a timeline of three rows: "Ana reads 20, Ben reads 20", "both pour", "Ana writes 19, Ben writes 19 over it". In one corner, a violet box labelled "strict xfail test: assert 35 == 20", and in the other, a slate box labelled "database: the same lost update".',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.6, 0] },
    description: 'One teal milk count stands in the middle of the kitchen floor, with nobody near it yet.',
  },
  steps: {
    'what-is-a-race': {
      camera: { position: [0, 7, 9], target: [0, 0.6, 0] },
      highlight: ['baristas', 'count'],
      keyTerm: 'Race condition',
      description:
        'Two orange baristas, Ana and Ben, step up either side of the teal count. Both will change it at the same moment.',
    },
    'the-saturday-rush': {
      camera: { position: [0, 8, 11], target: [0, 0.4, 0.5] },
      highlight: ['rush'],
      keyTerm: 'The Saturday rush',
      description:
        'Two more orange baristas join them in front: four threads, five lattes each, all from the one shared count.',
    },
    'read-modify-write': {
      camera: { position: [0, 5, 7], target: [0, 1, 0] },
      highlight: ['notepads', 'lost'],
      keyTerm: 'Read-modify-write',
      description:
        'A yellow notepad rises above each barista: each copies the same number, then writes its copy back. A pink block marks the update that was overwritten.',
    },
    'plus-equals-is-not-atomic': {
      camera: { position: [-2, 5, 7], target: [-2, 1.2, 0] },
      highlight: ['notepads'],
      keyTerm: 'Not atomic',
      description:
        'Ana’s notepad splits into three thin yellow layers: load, add, store. Another thread can step in between any two of them.',
    },
    'forcing-the-race': {
      camera: { position: [0, 6, 8], target: [0, 0.6, 0.8] },
      highlight: ['pour'],
      keyTerm: 'Forcing the race',
      description:
        'A long yellow pour bar sits between every read and write. While each barista pours, the others all read the same number.',
    },
    'why-races-hide': {
      camera: { position: [0, 7, 9], target: [0, 0.6, 0.4] },
      highlight: ['pour', 'lost'],
      keyTerm: 'Heisenbug',
      description:
        'The pour bar shrinks to almost nothing and the pink block sinks out of sight: the race is still there, just hiding.',
    },
    'catch-it-in-a-test': {
      camera: { position: [3, 6, 8], target: [3, 0.6, -1] },
      highlight: ['test'],
      keyTerm: 'Strict xfail',
      description:
        'A violet block, the race test, rises behind the count. It expects 20, sees 35, and writes the bug down.',
    },
    'the-same-bug-in-a-database': {
      camera: { position: [-3, 6, 8], target: [-3, 0.6, -1] },
      highlight: ['database'],
      keyTerm: 'Lost update',
      description:
        'A slate block, a database, rises on the other side. Two web requests read and write its stock the same way: the same lost update.',
    },
  },
  hotspots: [],
});
