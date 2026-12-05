import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AWS CDK in TypeScript · Aspects & cdk-nag — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café's construct tree, visited by the Tags Aspect and the point-in-time recovery Aspect, then checked by cdk-nag at the end of the synth, with one finding fixed and one acknowledged",
  fallback: {
    image: '/scenes/aws-cdk-aspects-cdk-nag.svg',
    alt: "The café's construct tree, from left to right. A grey App block. Two purple stack blocks, CafeMessaging at the back and Cafe at the front. Then the constructs: a yellow OrderPlacedQueue with a second yellow dead-letter queue behind it, a cream menu bucket, a grey OrdersApi, two orange functions and three teal tables (Orders, Feedback and Specials). A pink see-through sheet labelled Aspect lies over the whole Cafe stack, and small yellow tag badges sit on the bucket, API, functions and tables. On the right, a see-through purple wall labelled cdk-nag checks the finished templates. A cream note on the API reads: acknowledged, APIG4, anyone can order at the counter.",
  },
  initial: {
    camera: { position: [0, 9, 13], target: [0.5, 0.4, 0] },
    description:
      "The café's construct tree, laid out from left to right: the App, its two stacks, and every construct inside them, from the queue to the three tables. Nothing checks it yet.",
  },
  steps: {
    'what-is-an-aspect': {
      camera: { position: [1, 8, 11], target: [2.5, 0.4, 0.8] },
      highlight: ['aspect', 'tags'],
      keyTerm: 'Aspect',
      description:
        'A see-through pink sheet, the Tags Aspect, lies over the whole Cafe stack: in the prepare phase it visits every construct below it. A small yellow tag badge appears on each construct that can be tagged: the bucket, the API, the functions and the tables.',
    },
    'write-an-aspect': {
      camera: { position: [4, 6, 9], target: [5, 0.5, 1.6] },
      highlight: ['tables', 'table-flags'],
      keyTerm: 'Annotations.of(node).addError',
      description:
        "The café's own Aspect visits every construct too, but acts only on tables. A pink error flag rises over each of the three teal tables, Orders, Feedback and Specials, because none has point-in-time recovery.",
    },
    'meet-cdk-nag': {
      camera: { position: [2, 8, 13], target: [3, 0.6, 0] },
      highlight: ['nag'],
      keyTerm: 'Validation plugin',
      description:
        'A see-through purple wall rises on the right: cdk-nag, a validation plugin that reads the finished templates at the very end of the synth. More pink flags appear where it finds a broken rule, on the queue and on the API.',
    },
    'read-a-finding': {
      camera: { position: [-1, 5, 6], target: [1.2, 1.6, -2.6] },
      highlight: ['queue', 'queue-flag'],
      keyTerm: 'Finding',
      description:
        "The queue's pink flag lifts up to be read: the line of code that made the queue, the rule's message and pack, the construct's path, and the id to acknowledge it with, AwsSolutions-SQS3.",
    },
    'fix-a-finding': {
      camera: { position: [-1, 6, 6], target: [1.2, 0.4, -3.2] },
      highlight: ['dlq'],
      keyTerm: 'Dead-letter queue',
      description:
        "A second yellow queue appears behind the first: the dead-letter queue, where a message goes after three failed tries. The queue's flag drops away, and so do the tables' flags, now that each table has point-in-time recovery.",
    },
    'acknowledge-with-a-reason': {
      camera: { position: [1, 6, 9], target: [1.5, 0.8, 1.8] },
      highlight: ['note'],
      keyTerm: 'Acknowledge',
      description:
        "The API's flag turns into a cream note pinned to the API: acknowledged, AwsSolutions-APIG4, because anyone can order at the café counter. With every finding fixed or acknowledged, the purple wall lets the templates through.",
    },
  },
  hotspots: [],
});
