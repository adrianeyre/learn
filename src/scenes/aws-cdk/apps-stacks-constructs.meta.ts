import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AWS CDK in TypeScript · Apps, Stacks & Constructs — Scene data (no Three.js): the clip's shots, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café's construct tree, App to Cafe stack to menu bucket, beside an L1 bucket, and the template in cdk.out each resource lands in with its logical ID",
  fallback: {
    image: '/scenes/aws-cdk-apps-stacks-constructs.svg',
    alt: 'A tree on the left: a slate block labelled App at the top, a yellow block labelled Cafe stack below it, and under that a violet L2 block labelled MenuBucket holding two small teal blocks, Resource and Policy, beside a single teal L1 block labelled ReceiptsBucket. On the right, an orange sheet labelled Cafe.template.json in cdk.out lists MenuBucketC8A69DE7, MenuBucketPolicy7406B68D and ReceiptsBucket, with a line from each teal block to its entry.',
  },
  initial: {
    camera: { position: [0, 6, 12], target: [0, 1.5, 0] },
    description:
      'A tree of blocks on the left, the café’s app, and an orange sheet on the right, the CloudFormation template in cdk.out.',
  },
  steps: {
    'the-construct-tree': {
      camera: { position: [-2, 5, 9], target: [-2, 2, 0] },
      highlight: ['app', 'stack', 'menu'],
      keyTerm: 'Construct tree',
      description:
        'The slate App sits at the top. The yellow Cafe stack sits inside it, and the violet MenuBucket construct inside the stack. Each one was made with a scope, an id and props.',
    },
    'synth-and-cdk-out': {
      camera: { position: [2, 4.5, 9], target: [2, 1.5, 0] },
      highlight: ['template'],
      keyTerm: 'cdk synth',
      description:
        'cdk synth walks the tree. The Cafe stack collects every resource inside it and writes them as one orange template, Cafe.template.json, in cdk.out: one row for the bucket, one for its policy.',
    },
    'l1-l2-l3': {
      camera: { position: [-2.5, 3, 7], target: [-2.5, 0.8, 0] },
      highlight: ['menu', 'menu-resource', 'menu-policy'],
      keyTerm: 'L2 construct',
      description:
        'The violet MenuBucket is an L2. Inside it are two teal resources it made for you from one line: Resource, the bucket itself, and Policy, which refuses anything but HTTPS.',
    },
    'l1-beside-l2': {
      camera: { position: [0, 3, 7], target: [-0.5, 0.8, 0] },
      highlight: ['receipts'],
      keyTerm: 'L1 construct',
      description:
        'Beside it, a single teal block rises: the L1 ReceiptsBucket, an s3.CfnBucket. It is exactly one CloudFormation resource, with nothing added for you, and a third row appears in the template.',
    },
    'logical-ids': {
      camera: { position: [3.5, 3.5, 7], target: [3.5, 1.5, 0] },
      highlight: ['template', 'menu-resource', 'receipts'],
      keyTerm: 'Logical ID',
      description:
        'Each resource lands in the template under a logical ID made from its path: MenuBucketC8A69DE7 for the bucket, and plain ReceiptsBucket for the L1 straight inside the stack. Rename a construct and its ID changes.',
    },
  },
  hotspots: [],
});
