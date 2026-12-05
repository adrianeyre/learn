import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AWS CDK in TypeScript · CDK in CI/CD — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    "A change to the café's CDK app passing the check job's gates, a diff for reviewers and an OIDC sign-in before the Dev Stage is deployed, with CDK Pipelines alongside",
  fallback: {
    image: '/scenes/aws-cdk-cdk-in-ci-cd.svg',
    alt: 'Three panels. First, "Check": a pink change card on a track passes three slate gates, npm ci, cdk synth and npm test, with a green tick. Second, "Diff": a yellow diff card rises above the track for a reviewer to read, and a yellow key marked OIDC hangs beside a violet gate. Third, "Deploy": two teal blocks, the Dev Stage, stand up in AWS. Underneath, a smaller orange loop inside AWS is labelled CDK Pipelines: it runs in your account and updates itself.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.4, 0] },
    description:
      "A laptop on the left points straight at the café's two teal Dev blocks on the right. In the middle, an empty track waits, with no gates on it yet.",
  },
  steps: {
    'why-check-every-change': {
      camera: { position: [0, 7, 11], target: [0, 0.4, 0] },
      highlight: ['laptop', 'runner'],
      keyTerm: 'Pipeline',
      description:
        'The laptop steps back, and a slate runner appears at the start of the track: from now on, every change goes through the pipeline, the same way every time.',
    },
    'the-check-job': {
      camera: { position: [-2, 5.5, 8], target: [-2, 0.6, 0] },
      highlight: ['gate-ci', 'gate-synth', 'gate-test', 'change'],
      keyTerm: 'check job',
      description:
        'A pink change card, a pull request, rolls through three gates: npm ci, cdk synth (with the Aspect and cdk-nag) and npm test. A failing check would stop the card here.',
    },
    'read-the-workflow': {
      camera: { position: [0, 9, 10], target: [0.5, 0, 0] },
      highlight: ['gate-ci', 'gate-synth', 'gate-test', 'gate-aws'],
      keyTerm: 'Workflow',
      description:
        'From above, the whole workflow: the check gates for every change, then a violet gate where the AWS jobs wait. They only run once the AWS_ROLE_ARN variable is set.',
    },
    'diff-for-reviewers': {
      camera: { position: [0.5, 6, 8], target: [0.5, 1, 0] },
      highlight: ['diff', 'gate-aws'],
      keyTerm: 'cdk diff',
      description:
        'A yellow diff card rises above the change. On a pull request, the reviewer reads what would change in the deployed stacks before approving.',
    },
    'deploy-with-oidc': {
      camera: { position: [2.5, 6, 9], target: [2.5, 0.8, 0] },
      highlight: ['key', 'gate-aws', 'cafe'],
      keyTerm: 'OIDC',
      description:
        "After the merge, a short-lived OIDC key unlocks the violet gate, with no stored AWS keys, and the pipeline deploys the Dev Stage: the café's two teal blocks rise.",
    },
    'cdk-pipelines-compared': {
      camera: { position: [3, 7, 10], target: [3.5, 0.5, 0] },
      highlight: ['pipelines'],
      keyTerm: 'CDK Pipelines',
      description:
        'Beside the café, an orange loop appears inside AWS: CDK Pipelines, a pipeline that lives in your account, updates itself and deploys each Stage in turn.',
    },
  },
  hotspots: [],
});
