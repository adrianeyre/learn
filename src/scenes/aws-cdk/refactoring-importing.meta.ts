import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AWS CDK in TypeScript · Refactoring & Importing — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café's orders table keeping or losing its logical ID as it moves into a new construct, then a hand-made bucket imported and the till's template migrated",
  fallback: {
    image: '/scenes/aws-cdk-refactoring-importing.svg',
    alt: 'Three panels. First, "Move": the teal orders table moves from the Cafe stack into a violet CafeOrders box. Its yellow name tag, OrdersTable315BB997, stays with it, so the table is kept. A crossed-out pink table beside it shows what happens without the tag: a new, empty table with a new logical ID. Second, "Import": an orange bucket made by hand slides into the Cafe stack. Third, "Migrate": a yellow sheet, till.yaml, turns into a small stack with a bucket and a table, keeping the same names.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.3, 0] },
    description:
      'The Cafe stack, a long slate platform. On it sits the teal orders table, as it was deployed. Nothing has moved yet.',
  },
  steps: {
    'how-logical-ids-are-made': {
      camera: { position: [-1, 5, 7], target: [-1.5, 0.6, 0] },
      highlight: ['table', 'tag'],
      keyTerm: 'Logical ID',
      description:
        'A yellow tag floats above the table: its logical ID, OrdersTable315BB997, made from its path in the construct tree, OrdersTable/Resource.',
    },
    'why-a-new-id-replaces': {
      camera: { position: [0.5, 6, 8], target: [0.5, 0.5, 0] },
      highlight: ['orders-box', 'new-table'],
      keyTerm: 'Replacement',
      description:
        'The table moves into a violet CafeOrders box, its path changes, and so does its ID. CloudFormation sees a pink, empty table arrive, and the old table, with its orders, sinks out of sight.',
    },
    'move-without-replacing': {
      camera: { position: [1.5, 5.5, 7], target: [1.5, 0.6, 0] },
      highlight: ['table', 'tag', 'orders-box'],
      keyTerm: 'overrideLogicalId',
      description:
        'Try again with overrideLogicalId: the table moves into the box, but its yellow tag keeps the old ID, so CloudFormation keeps the same table, orders and all.',
    },
    'cdk-refactor': {
      camera: { position: [0.5, 7, 8], target: [0.5, 0.4, 0] },
      highlight: ['arrow', 'table'],
      keyTerm: 'cdk refactor',
      description:
        'An arrow runs from the old place to the new one: cdk refactor renames the table inside the deployed stack, so the code can use its new ID and nothing is replaced.',
    },
    'import-things-made-by-hand': {
      camera: { position: [2.5, 6, 9], target: [1.5, 0.4, 1] },
      highlight: ['bucket'],
      keyTerm: 'cdk import',
      description:
        'An orange bucket, made by hand outside any stack, slides onto the Cafe stack. cdk import adopts it as it is, without making a new one.',
    },
    'migrate-a-template': {
      camera: { position: [-3, 7, 9], target: [-4, 0.4, 0] },
      highlight: ['template', 'till'],
      keyTerm: 'cdk migrate',
      description:
        "On the left, a yellow sheet, the till's hand-made template, becomes a new stack with a bucket and a table: cdk migrate writes a CDK app that keeps their logical IDs.",
    },
  },
  hotspots: [],
});
