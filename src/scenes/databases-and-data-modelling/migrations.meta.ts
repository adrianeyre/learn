import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Databases & Data Modelling · Migrations — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. Numbered migration slabs stack up like a staircase; the café's database climbs them one
 * at a time while a ledger (schema_migrations) records each step; the customers table gains a column, then an old
 * column fades out after a new one is added; an edited step leaves two databases at "version 4" that differ.
 */
export default defineSceneMeta({
  title:
    'Numbered migration files stacking up like a staircase, with the café’s database climbing them one version at a time',
  fallback: {
    image: '/scenes/databases-and-data-modelling-migrations.svg',
    alt: 'A staircase of four numbered steps rising from left to right: 001 create tables (purple), 002 allergens (teal), 003 index (orange) and 004 loyalty points (yellow). A pink cube labelled cafe.db stands on the top step, with the label "version 4". Beside the stairs, a ledger labelled schema_migrations has four rows, 1 to 4. On the right, the customers table has columns id, name, email and a new yellow column, loyalty_points, with the label "ADD COLUMN ... DEFAULT 0: old code still works". Below, three arrows show expand, move the code, then contract. A boxed note reads: never edit a step that has run; add a new one: 005, 006, and so on. Along the bottom: every database climbs the same steps, in order, once each.',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [-0.5, 0.8, 0] },
    description:
      'An empty floor. On the right stands the café’s customers table, three columns wide. On the left, nothing yet.',
  },
  steps: {
    'why-migrations': {
      camera: { position: [-1, 5, 10], target: [-1, 0.8, 0] },
      highlight: ['drift'],
      keyTerm: 'Schema drift',
      description:
        'Two databases stand on the floor at different heights, one a pink cube and one grey. Nothing says which changes each has had, so they no longer match.',
    },
    'numbered-files': {
      camera: { position: [-2, 5, 9], target: [-2, 0.8, 0] },
      highlight: ['steps'],
      keyTerm: 'Numbered migrations',
      description:
        'Three numbered slabs rise from the floor as a staircase, each higher than the last: 001 purple, 002 teal and 003 orange. The pink database climbs them in order and stands on step 003.',
    },
    'the-runner': {
      camera: { position: [-1, 5, 9], target: [-1, 0.5, 1.5] },
      highlight: ['ledger'],
      keyTerm: 'schema_migrations',
      description:
        'In front of the stairs, a ledger lights up with three small blocks, one for each step the database has climbed. The highest number is its version: 3.',
    },
    'write-a-migration': {
      camera: { position: [-0.5, 5.5, 9], target: [-0.5, 1, 0.5] },
      highlight: ['step-4', 'ledger'],
      keyTerm: 'Migration 004',
      description:
        'A fourth, yellow slab rises at the top of the stairs: 004, loyalty points. The pink database steps up onto it, and a fourth block joins the ledger. Version 4.',
    },
    'add-a-column-safely': {
      camera: { position: [2, 5, 8], target: [2.5, 0.5, 0] },
      highlight: ['new-column', 'till'],
      keyTerm: 'Expand',
      description:
        'The customers table on the right grows a fourth, yellow column. A teal till beside it, still running the old code, keeps working.',
    },
    'expand-and-contract': {
      camera: { position: [2, 5, 8], target: [2.5, 0.5, 0] },
      highlight: ['old-column', 'new-column'],
      keyTerm: 'Expand, then contract',
      description:
        'The table has the new column beside the old one. Once no code reads the old column, it fades to glass and drops away: the contract step.',
    },
    'never-edit-applied': {
      camera: { position: [-1, 5.5, 9.5], target: [-1, 1, 0] },
      highlight: ['step-4', 'drift'],
      keyTerm: 'Never edit an applied migration',
      description:
        'Step 004 turns pink: someone edited it after it ran. A grey fresh database lands on the top step next to the pink one. Both say version 4, but the grey one wears an extra pink band the other never got.',
    },
  },
  hotspots: [],
});
