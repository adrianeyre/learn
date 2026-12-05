import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SQL & PostgreSQL · Changing Data — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. The café's stock table is a stack of rows, each with a bar for its quantity. Rows slide in
 * (INSERT), bars change length (UPDATE), a row drops away (DELETE), a delivery crate fills or adds a row (upsert),
 * and a glass dome over the table (a transaction) lets every change be thrown away.
 */
export default defineSceneMeta({
  title:
    "The café's stock table as a stack of rows with quantity bars, changed by INSERT, UPDATE, DELETE and an upsert, inside a glass transaction dome",
  fallback: {
    image: '/scenes/sql-and-postgresql-changing-data.svg',
    alt: "The café's stock table drawn as a stack of rows, each with a bar showing its quantity. A teal row for matcha powder slides in at the bottom, labelled INSERT, and a copy of it flies to a psql window on the left, labelled RETURNING stock_id 17. The oat milk row's bar is shorter and yellow, labelled UPDATE quantity = quantity - 1. A pink Pumpkin spice latte row falls away, labelled DELETE, while a Latte row is held in place by a chain to the order lines, labelled foreign key. On the right a delivery crate tips into the oat milk row, making its bar longer, and adds a new coconut milk row, labelled ON CONFLICT (ingredient) DO UPDATE. A see-through glass dome covers the whole table, labelled BEGIN, with two buttons in front of it: COMMIT keeps the changes and ROLLBACK throws them away.",
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.8, 0] },
    description:
      "The café's stock table stands in the middle as a stack of rows, one per ingredient, each with a bar for how much is in stock. A psql window stands to the left.",
  },
  steps: {
    insert: {
      camera: { position: [0, 5, 9], target: [0, 0.6, 0] },
      highlight: ['new-row'],
      keyTerm: 'INSERT',
      description:
        'INSERT: a new teal row, matcha powder, slides in at the end of the table. The database gives it the next number itself.',
    },
    returning: {
      camera: { position: [-2, 5, 9], target: [-2, 0.8, 0] },
      highlight: ['returned', 'new-row'],
      keyTerm: 'RETURNING',
      description:
        'RETURNING: a small copy of the new row flies from the table to the psql window, so you see its new number straight away, without a second query.',
    },
    update: {
      camera: { position: [0, 5, 9], target: [0, 0.8, 0] },
      highlight: ['oat-milk'],
      keyTerm: 'UPDATE … WHERE',
      description:
        'UPDATE: only the oat milk row, the one the WHERE matches, turns yellow and its bar gets shorter. Every other row stays as it was.',
    },
    delete: {
      camera: { position: [1, 5, 9], target: [1, 0.6, 0] },
      highlight: ['pumpkin', 'chain'],
      keyTerm: 'DELETE',
      description:
        'DELETE: the pink Pumpkin spice latte row drops away. Beside it, the Latte row is held by a chain to the order lines: a foreign key stops it being deleted.',
    },
    upsert: {
      camera: { position: [2.5, 5, 9], target: [2, 0.8, 0] },
      highlight: ['crate', 'oat-milk', 'coconut'],
      keyTerm: 'ON CONFLICT',
      description:
        'Upsert: a delivery crate arrives. Oat milk is already there, so its bar grows longer (DO UPDATE). Coconut milk is new, so it gets a new row (INSERT).',
    },
    transactions: {
      camera: { position: [0, 6, 10], target: [0, 1, 0] },
      highlight: ['dome'],
      keyTerm: 'BEGIN … ROLLBACK',
      description:
        'BEGIN puts a glass dome over the table: changes made under it are only a trial. In front stand two buttons, a teal COMMIT that keeps them all and a pink ROLLBACK that throws them all away.',
    },
    'change-safely': {
      camera: { position: [0, 7, 11], target: [0, 0.8, 0.5] },
      highlight: ['checklist'],
      keyTerm: 'Look, BEGIN, change, check, COMMIT',
      description:
        'Five stepping stones lead to the table: look with SELECT, BEGIN, change with RETURNING, check the count, then COMMIT or ROLLBACK.',
    },
  },
  hotspots: [],
});
