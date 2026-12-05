import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Helm & GitOps · Promoting Between Environments — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. A teal Git block at the back holds one violet chart with two values cards, yellow for
 * dev and orange for prod. An orange Argo CD block in the middle feeds two platforms, cafe-dev and cafe-prod. For the
 * branch layout, two slate rails split apart and a pink gap opens between them. A promotion is a yellow pull-request
 * card that slides into the Git block: first beside the dev card, and the dev platform's Pod turns teal (1.1); then
 * beside the prod card, and prod's three Pods turn teal too.
 */
export default defineSceneMeta({
  title:
    "The café's Git repository holding one chart with a values file for dev and one for prod, with Argo CD deploying each to its own namespace, and image 1.1 promoted from dev to prod by two pull requests",
  fallback: {
    image: '/scenes/helm-and-gitops-promoting-between-environments.svg',
    alt: 'At the top, a teal block labelled "Git: cafe-gitops, main" holding a violet chart box with two cards, "values-dev.yaml: tag 1.1" in yellow and "values-prod.yaml: tag 1.1" in orange. Two yellow cards beside them read "PR #1 dev: learn-cafe 1.1" and "PR #2 prod: learn-cafe 1.1". In the middle, an orange block labelled "Argo CD" with two arrows down: one to a platform labelled "cafe-dev" with one teal Pod marked 1.1, the other to a platform labelled "cafe-prod" with three teal Pods marked 1.1. A numbered path reads "1 merge to dev, 2 check dev, 3 merge to prod".',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
    description: 'Two platforms, cafe-dev with one Pod and cafe-prod with three, both running café 1.0.',
  },
  steps: {
    'environments-in-git': {
      camera: { position: [0, 6.5, 10.5], target: [0, 0.8, -0.5] },
      highlight: ['git', 'dev-values', 'prod-values', 'argo'],
      keyTerm: 'One repository, two environments',
      description:
        'A teal Git block holds one violet chart with two small cards: yellow values-dev and orange values-prod. Argo CD reads the chart twice, once with each card, and deploys dev on the left and prod on the right.',
    },
    'layout-folders': {
      camera: { position: [0, 6, 8.5], target: [0, 1, -1.5] },
      highlight: ['dev-values', 'prod-values'],
      keyTerm: 'A file or folder per environment',
      description:
        'The two values cards sit side by side in the same Git block, on one branch, so you see every environment at once.',
    },
    'layout-branches': {
      camera: { position: [-2, 6, 8.5], target: [-1.5, 0.8, -1.5] },
      highlight: ['branches'],
      keyTerm: 'A branch per environment',
      description:
        'Two slate rails split away from the Git block, one per branch, and a pink gap opens between them: the branches drift apart, and merging one into the other carries changes you never meant to promote.',
    },
    promotion: {
      camera: { position: [0, 6.5, 10], target: [0, 0.6, 0.5] },
      highlight: ['image'],
      keyTerm: 'Promotion',
      description:
        'A teal image block, learn-cafe 1.1, appears beside the Git block. It is built once; promotion moves the same image from dev to prod by changing one line in Git.',
    },
    'pull-request-to-dev': {
      camera: { position: [-2.5, 6, 9], target: [-2, 0.6, 0.5] },
      highlight: ['pr-dev', 'dev'],
      keyTerm: 'Pull request to dev',
      description:
        "A yellow pull-request card slides into the Git block beside the dev card. Once it's merged, Argo CD syncs, and the Pod on the dev platform turns teal: dev runs 1.1.",
    },
    'check-dev': {
      camera: { position: [-3, 5, 7], target: [-2.5, 0.5, 2] },
      highlight: ['dev'],
      keyTerm: 'Check before you promote',
      description: 'The dev platform glows: Synced and Healthy, running 1.1. Prod is still on 1.0.',
    },
    'promote-to-prod': {
      camera: { position: [2.5, 6, 9], target: [2, 0.6, 0.5] },
      highlight: ['pr-prod', 'prod'],
      keyTerm: 'Pull request to prod',
      description:
        "A second yellow card slides in beside the prod card. When it's merged, the three Pods on the prod platform turn teal: prod runs the same 1.1 that dev tested.",
    },
    'how-it-fits': {
      camera: { position: [0, 7.5, 11.5], target: [0, 0.8, 0] },
      highlight: ['git', 'argo', 'dev', 'prod', 'pr-dev', 'pr-prod'],
      keyTerm: 'Change Git, one environment at a time',
      description:
        'Everything together: one repository with a values file per environment, two merged pull requests, Argo CD, and both environments running image 1.1.',
    },
  },
  hotspots: [],
});
