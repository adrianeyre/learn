import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AWS CDK in TypeScript · Props, Outputs & Cross-Stack References — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café's stack taking typed props, publishing outputs, and reading the messaging stack's queue through a weak or a strong cross-stack reference",
  fallback: {
    image: '/scenes/aws-cdk-props-outputs-cross-stack-references.svg',
    alt: 'Two grey platforms, each one stack. On the left, CafeMessaging holds a yellow queue, OrderPlacedQueue, with an orange output tag in front of it. On the right, Cafe holds a teal menu bucket, with a purple props card in front reading CafeStackProps: cafeName and orderPlacedQueue, behind a pink gate labelled tsc. Two cream output tags stand at the front of Cafe: MenuBucketName and OrderPlacedQueueUrl. A thin cream line labelled Fn::GetStackOutput, weak, runs from the orange output tag to the OrderPlacedQueueUrl tag. Below, a second picture shows the strong version: a thick line labelled Fn::ImportValue, and a purple Export lock on the orange output tag.',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.5, 0] },
    description:
      'A grey platform on the right is the café\'s stack, Cafe, with its teal menu bucket. On the left, a second platform is the new CafeMessaging stack, with a yellow queue for "order placed" messages.',
  },
  steps: {
    'typed-props': {
      camera: { position: [3, 5.5, 9], target: [2.5, 0.8, 0.8] },
      highlight: ['props'],
      keyTerm: 'Props interface',
      description:
        "A purple card slides in front of the café's stack: CafeStackProps. It lists the two settings the stack needs, cafeName and orderPlacedQueue, each with its type. The app hands the values in when it makes the stack.",
    },
    'type-checks': {
      camera: { position: [4, 4.5, 8], target: [2.5, 0.8, 1.6] },
      highlight: ['gate'],
      keyTerm: 'Type check',
      description:
        'A pink gate rises between the card and the stack: tsc, the TypeScript compiler. Every setting passes through it before cdk synth goes on. A missing cafeName would stop at the gate, on your own computer.',
    },
    'cfn-output': {
      camera: { position: [3, 5, 10], target: [3, 0.6, 1.5] },
      highlight: ['outputs'],
      keyTerm: 'CfnOutput',
      description:
        "Two cream tags pop up at the front of the café's stack: its outputs, MenuBucketName and OrderPlacedQueueUrl. They're named values that cdk deploy prints at the end, and that other stacks and tools can read.",
    },
    'share-a-resource': {
      camera: { position: [0, 7, 12], target: [0, 0.5, 0.6] },
      highlight: ['producer-output', 'weak-line'],
      keyTerm: 'Weak reference',
      description:
        'An orange output tag appears in front of the queue, made by the CDK, not by you. A thin cream line runs from it to the OrderPlacedQueueUrl tag: Fn::GetStackOutput, a weak reference. The messaging stack deploys first.',
    },
    'strong-references': {
      camera: { position: [-1, 6, 10], target: [-0.5, 0.5, 0.8] },
      highlight: ['export', 'strong-line'],
      keyTerm: 'Export and ImportValue',
      description:
        "With strong references, a purple Export lock clamps onto the orange tag, and the line thickens: Fn::ImportValue. CloudFormation now refuses to remove the export while the café's stack still imports it.",
    },
  },
  hotspots: [],
});
