import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AWS CDK in TypeScript · The Café in the Cloud — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The dev café deployed from your computer to AWS: its two stacks, an order travelling from curl to the table, a change, a deploy that rolls back, and the clean-up',
  fallback: {
    image: '/scenes/aws-cdk-the-cafe-in-the-cloud.svg',
    alt: "On the left, a grey laptop labelled your computer, wearing a purple credentials badge. In the middle, a violet CloudFormation block, with the CDKToolkit stack's teal staging bucket behind it. On the right, AWS in eu-west-2 holds two stacks. At the back, Dev-Messaging: a yellow order-placed queue. At the front, Dev-Cafe: a teal menu bucket, a grey orders API, an orange place-order function and a teal stack of three slabs for the orders table. A cream curl line runs from the laptop to the API, and a small cream order cube sits on the table. A pink card above the function reads reservedConcurrentExecutions 5000, refused, rolled back. A caption below says cdk destroy, then delete the retained log groups, the CDKToolkit stack and the staging bucket.",
  },
  initial: {
    camera: { position: [0, 8, 14], target: [0, 0.6, 0] },
    description:
      'Your computer on the left, with the café app. On the right, the London Region of your AWS account, still empty.',
  },
  steps: {
    'get-ready': {
      camera: { position: [-3, 6, 11], target: [-2, 0.6, 0] },
      highlight: ['badge', 'staging'],
      keyTerm: 'Credentials',
      description:
        "A purple badge appears on the laptop: the short-lived credentials from aws login. In the middle, CloudFormation waits, with the CDKToolkit stack's staging bucket behind it from bootstrapping.",
    },
    'deploy-dev': {
      camera: { position: [2, 8, 13], target: [2, 0.6, 0] },
      highlight: ['queue', 'cafe'],
      keyTerm: 'Stack outputs',
      description:
        "The yellow queue rises first, in Dev-Messaging, because the café uses it. Then Dev-Cafe rises in front: the menu bucket, the orders API, the place-order function and the orders table. Its outputs, such as the API's URL, are printed when it's done.",
    },
    'place-an-order': {
      camera: { position: [3, 6, 10], target: [3, 0.6, 0.6] },
      highlight: ['curl', 'order'],
      keyTerm: 'curl',
      description:
        'A cream line runs from the laptop to the orders API: curl sending POST /orders. The function checks the menu, and a small cream order cube lands on the table, where aws dynamodb scan finds it.',
    },
    'change-and-diff': {
      camera: { position: [4, 5, 9], target: [4, 1, 0.6] },
      highlight: ['function', 'menu'],
      keyTerm: 'cdk diff',
      description:
        'The function and the menu bucket glow: the flat white changes their code and the menu page, each a new zip. cdk diff shows them as changed in place. Nothing is added, removed or replaced.',
    },
    'a-failed-deploy': {
      camera: { position: [4, 5, 8], target: [4, 1.4, 0.6] },
      highlight: ['refused'],
      keyTerm: 'Rollback',
      description:
        'A pink card lifts above the function: reservedConcurrentExecutions 5000, refused by Lambda. CloudFormation rolls back, so the function stays as it was, and the café keeps working.',
    },
    'clean-up': {
      camera: { position: [0, 8, 14], target: [0, 0.6, 0] },
      highlight: ['logs'],
      keyTerm: 'Clean up',
      description:
        "cdk destroy lowers both stacks into the floor. Five small grey log groups are left behind, because they're retained, so you delete them too, then the CDKToolkit stack and its staging bucket.",
    },
  },
  hotspots: [],
});
