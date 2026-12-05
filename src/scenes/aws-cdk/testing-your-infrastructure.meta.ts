import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AWS CDK in TypeScript · Testing Your Infrastructure — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café's stack synthesised into a template inside a test, checked by fine-grained assertions and compared with a saved snapshot, catching a renamed table before it reaches AWS",
  fallback: {
    image: '/scenes/aws-cdk-testing-your-infrastructure.svg',
    alt: 'On the left, a purple block labelled CafeStack, built in a new App with the context from cdk.json, a small grey card beside it. An arrow labelled Template.fromStack leads to a tall cream sheet in the middle: the synthesised template, with a teal row for the orders table, an orange row for a function and a pink row for its policy. Small green tick lamps point at single rows: fine-grained assertions such as hasResourceProperties and resourceCountIs. On the right, a second cream sheet in a see-through frame, labelled snapshot, laid beside the template to compare the whole thing. At the front, a grey wall labelled deploy, with a red lamp in front of it: the logical ID test failing on a renamed table, so nothing reaches AWS.',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.8, 0] },
    description: "The café's stack, as TypeScript, on the left. A test is about to build it and look at what it makes.",
  },
  steps: {
    'why-test': {
      camera: { position: [0, 7, 12], target: [0, 0.8, 0] },
      highlight: ['template'],
      keyTerm: 'Template',
      description:
        "A tall cream sheet rises in the middle: the café stack's synthesised template. Tests check the template, never AWS, so they're quick, free and safe to run any time.",
    },
    'build-the-app': {
      camera: { position: [-3, 5.5, 8], target: [-3, 0.8, 0] },
      highlight: ['app', 'context'],
      keyTerm: 'Template.fromStack',
      description:
        'The stack is built in a new App, with a grey card beside it: the context from cdk.json, holding the feature flags. Template.fromStack synthesises it, so the test sees exactly the template cdk synth writes.',
    },
    'fine-grained-assertions': {
      camera: { position: [1, 5, 7], target: [0, 1.2, 0] },
      highlight: ['ticks'],
      keyTerm: 'Fine-grained assertion',
      description:
        'Small lamps light up beside single rows of the template: the table keyed on orderId, the count of API methods. Each fine-grained assertion checks one thing and ignores the rest.',
    },
    'match-and-capture': {
      camera: { position: [1, 4.5, 6], target: [0, 1.4, 0] },
      highlight: ['policy-row'],
      keyTerm: 'Match and Capture',
      description:
        "One lamp points at the pink policy row: Match.arrayWith finds the statement that matters among the others, and a Capture holds its actions so the test can check PutItem is there and Scan isn't.",
    },
    'snapshot-tests': {
      camera: { position: [2.5, 6, 10], target: [2, 1, 0] },
      highlight: ['snapshot'],
      keyTerm: 'Snapshot test',
      description:
        'A second sheet in a see-through frame slides in beside the template: the saved snapshot. The test compares the two, whole, and any difference at all fails it.',
    },
    'when-snapshots-mislead': {
      camera: { position: [2.5, 6, 10], target: [2, 1, 0] },
      highlight: ['snapshot'],
      keyTerm: 'Update with care',
      description:
        'The snapshot sheet flips to match the template: npm test -- -u accepts every difference, wanted or not. The fine-grained lamps stay where they are, still guarding what matters.',
    },
    'catch-a-risky-change': {
      camera: { position: [0, 6.5, 11], target: [0, 0.8, 1.5] },
      highlight: ['red-lamp', 'wall'],
      keyTerm: 'Caught before deploy',
      description:
        "The teal table row turns into a new one: the renamed construct's new logical ID. A lamp at the front turns red, the logical ID test failing, and a grey wall stops the change on its way to AWS.",
    },
  },
  hotspots: [],
});
