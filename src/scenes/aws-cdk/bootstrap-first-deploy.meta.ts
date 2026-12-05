import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AWS CDK in TypeScript · Bootstrap & First Deploy — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A laptop signing in to an AWS Region, the CDKToolkit stack bootstrapped there, and the café stack deployed, destroyed and cleaned up',
  fallback: {
    image: '/scenes/aws-cdk-bootstrap-first-deploy.svg',
    alt: 'Three panels. First, "Bootstrap": a purple laptop joined by a yellow key, labelled "signed in", to a grey AWS Region marked eu-west-2, holding the CDKToolkit stack: a staging bucket, a container repository, IAM roles and a version tag. Second, "Deploy": the laptop sends the template to the staging bucket, and the Cafe stack appears beside it, a teal menu bucket holding the menu page. Third, "Destroy": with RETAIN, the Cafe stack has gone but a pale bucket is left behind, labelled "orphaned"; with DESTROY and autoDeleteObjects, nothing is left except CDKToolkit.',
  },
  initial: {
    camera: { position: [0, 6.5, 11], target: [0.5, 0.5, 0] },
    description:
      "A purple laptop on the left holds the café's CDK app. On the right is an empty grey platform: an AWS Region, eu-west-2 in London.",
  },
  steps: {
    'sign-in': {
      camera: { position: [-2, 5.5, 9], target: [-1.5, 0.5, 0] },
      highlight: ['laptop', 'key'],
      keyTerm: 'Credentials',
      description:
        'A yellow key appears between the laptop and the Region: you have signed in with the AWS CLI, and the CDK uses the same credentials. Nothing is in the Region yet.',
    },
    bootstrap: {
      camera: { position: [2.5, 5.5, 8.5], target: [2.5, 0.5, -0.8] },
      highlight: ['toolkit'],
      keyTerm: 'cdk bootstrap',
      description:
        'The CDKToolkit stack rises at the back of the Region: a staging bucket, a container repository, a row of IAM roles and a small version tag. It is made once for this account and Region.',
    },
    'first-deploy': {
      camera: { position: [1.5, 6, 10], target: [1.5, 0.5, 0] },
      highlight: ['template', 'cafe'],
      keyTerm: 'cdk deploy',
      description:
        'A sheet, the template, flies from the laptop into the staging bucket. Then the Cafe stack rises at the front of the Region: a teal menu bucket.',
    },
    'removal-policy': {
      camera: { position: [3, 5, 8], target: [3, 0.5, 1] },
      highlight: ['orphan'],
      keyTerm: 'RemovalPolicy.RETAIN',
      description:
        "cdk destroy removes the Cafe stack's platform, but the bucket stays behind, pale and alone: it was RETAIN, so it is orphaned and no stack owns it.",
    },
    'delete-with-the-stack': {
      camera: { position: [1.5, 6, 10], target: [1.5, 0.5, 0] },
      highlight: ['cafe', 'menu'],
      keyTerm: 'DESTROY and autoDeleteObjects',
      description:
        'The orphan is deleted by hand and the Cafe stack is deployed again. This time the bucket is marked to go with its stack, and a small white menu page waits beside it to be uploaded.',
    },
    'read-the-diff': {
      camera: { position: [0, 6, 9], target: [0, 0.5, 0.5] },
      highlight: ['diff', 'menu'],
      keyTerm: 'cdk diff',
      description:
        'Before deploying, a list floats above the laptop: three marks for added, changed and removed. After the deploy, the menu page sits inside the teal bucket.',
    },
    'clean-up': {
      camera: { position: [0, 6.5, 11], target: [0.5, 0.5, 0] },
      highlight: ['toolkit'],
      keyTerm: 'cdk destroy',
      description:
        'The whole Cafe stack sinks away, bucket and menu with it. Only CDKToolkit is left, ready for The Café in the Cloud, or to be deleted too.',
    },
  },
  hotspots: [],
});
