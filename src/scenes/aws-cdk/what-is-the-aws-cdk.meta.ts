import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AWS CDK in TypeScript · What Is the AWS CDK? — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A TypeScript app synthesised by the CDK into a CloudFormation template, which CloudFormation builds into a bucket in AWS',
  fallback: {
    image: '/scenes/aws-cdk-what-is-the-aws-cdk.svg',
    alt: 'Left to right along a path: a violet file labelled TypeScript app, an arrow labelled cdk synth, an orange sheet labelled CloudFormation template in cdk.out, an arrow labelled cdk deploy, a yellow block labelled CloudFormation, and a grey cloud labelled AWS holding a teal bucket, the menu bucket. A dashed box around the first two is labelled On your computer, free. Underneath, a slate laptop labelled cdk init makes the violet file.',
  },
  initial: {
    camera: { position: [0, 5.5, 12], target: [0, 1, 0] },
    description:
      'Along a path from left to right: a violet file, the café’s TypeScript app; an orange sheet, a CloudFormation template; a yellow block, CloudFormation; and a grey cloud, AWS.',
  },
  steps: {
    'infrastructure-as-code': {
      camera: { position: [-3, 4.5, 9], target: [-3, 1, 0] },
      highlight: ['app'],
      keyTerm: 'Infrastructure as code',
      description:
        'The violet file is code that describes the result the café wants: a menu bucket, reached only over HTTPS. It lives in Git, so every change is reviewed, and it can be applied again and again safely.',
    },
    'cdk-makes-cloudformation': {
      camera: { position: [0.5, 5, 11], target: [0.5, 1, -0.3] },
      highlight: ['template', 'cloudformation', 'bucket'],
      keyTerm: 'Synthesise',
      description:
        'cdk synth turns the app into an orange CloudFormation template. cdk deploy hands it to the yellow block, CloudFormation, which builds the teal menu bucket in the grey AWS cloud. The CDK never builds anything itself.',
    },
    'cdk-cloudformation-terraform': {
      camera: { position: [3, 4.5, 9], target: [3, 0.8, -0.3] },
      highlight: ['cloudformation', 'cloud'],
      keyTerm: 'CloudFormation',
      description:
        'CloudFormation does the building and keeps track of what it made, in the stack. That is the big difference from Terraform, which builds things itself, on any platform, and keeps track in a state file.',
    },
    'get-set-up': {
      camera: { position: [-4, 4, 8], target: [-4, 0.6, 1] },
      highlight: ['laptop'],
      keyTerm: 'Practice Repository',
      description:
        'A slate laptop appears under the app: your own computer. One script builds the café’s practice repository there, with the exact CDK version the Course uses, run with npx cdk.',
    },
    'typescript-in-5-minutes': {
      camera: { position: [-4.5, 3.5, 6], target: [-4.5, 1, 0] },
      highlight: ['app'],
      keyTerm: 'Class',
      description:
        'Close up on the violet file: TypeScript classes. The café’s stack extends cdk.Stack, its constructor calls super(scope, id, props), and its settings come in a props object described by an interface.',
    },
    'synth-the-app': {
      camera: { position: [-3, 4.5, 9], target: [-3, 1, 0] },
      highlight: ['app', 'template'],
      keyTerm: 'cdk.out',
      description:
        'cdk synth runs the app and writes the orange template into cdk.out, on the laptop. This half of the journey needs no AWS account and costs nothing. Even an empty stack gets CDKMetadata and a BootstrapVersion parameter.',
    },
    'cdk-init': {
      camera: { position: [-4, 4, 8], target: [-4, 0.8, 1] },
      highlight: ['laptop', 'app'],
      keyTerm: 'cdk init',
      description:
        'Back to the start: cdk init makes a brand new app in an empty folder on the laptop, and a new violet file rises from it, ready for the café’s resources.',
    },
  },
  hotspots: [],
});
