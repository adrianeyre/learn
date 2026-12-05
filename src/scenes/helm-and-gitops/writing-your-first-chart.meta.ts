import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Helm & GitOps · Writing Your First Chart — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. On the left, a stack of slate sheets is the café's folder of manifests. In the middle,
 * an open violet chart box appears (helm create), with a yellow Chart.yaml card and starter templates; the starters
 * are swapped for the café's sheets. A teal gate in front is helm lint. On the right, a release platform holds the
 * café's Pods.
 */
export default defineSceneMeta({
  title:
    "The café's folder of Kubernetes manifests moved into a new Helm chart, checked by helm lint, then installed as a release",
  fallback: {
    image: '/scenes/helm-and-gitops-writing-your-first-chart.svg',
    alt: 'On the left, a stack of grey sheets labelled "sample-app/k8s: 7 manifests". An arrow labelled "cp" leads to a violet box in the middle labelled "charts/learn-cafe", with a yellow card "Chart.yaml 0.1.0", a card "values.yaml" and a folder "templates/" holding the same sheets. Below the box, a teal gate labelled "helm lint: 0 chart(s) failed". An arrow labelled "helm install cafe" leads to a grey platform on the right labelled "release cafe in cafe-dev", holding two teal Pods.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
    description: "An empty floor, and the café's folder of manifests on the left.",
  },
  steps: {
    'helm-create': {
      camera: { position: [0, 5, 8], target: [0, 0.8, 0] },
      highlight: ['chart'],
      keyTerm: 'helm create',
      description: 'An open violet box appears in the middle: a new chart, already holding a starter set of templates.',
    },
    'chart-layout': {
      camera: { position: [0, 4.5, 6.5], target: [0, 1, 0] },
      highlight: ['chart-yaml', 'values', 'starters'],
      keyTerm: 'Chart layout',
      description:
        'Inside the box: a yellow Chart.yaml card, a values.yaml card, and a row of grey starter templates for a generic web app.',
    },
    'chart-yaml': {
      camera: { position: [0.5, 4.5, 6], target: [0, 1.2, 0] },
      highlight: ['chart-yaml'],
      keyTerm: 'Chart.yaml',
      description:
        "The yellow Chart.yaml card glows: it now names the café's chart, version 0.1.0, and appVersion 1.0.",
    },
    'bring-in-manifests': {
      camera: { position: [-1.5, 5, 8], target: [-1.5, 0.8, 0] },
      highlight: ['manifests', 'templates'],
      keyTerm: 'Templates from manifests',
      description:
        "The starter templates sink away, and the café's slate sheets move from the folder on the left into the chart's templates.",
    },
    'helm-lint': {
      camera: { position: [0, 4.5, 7.5], target: [0, 0.5, 1.5] },
      highlight: ['lint'],
      keyTerm: 'helm lint',
      description:
        'A teal gate rises in front of the chart: helm lint checks it before it goes anywhere near a cluster.',
    },
    'render-before-install': {
      camera: { position: [0, 5, 8], target: [0, 0.6, 1] },
      highlight: ['chart', 'lint'],
      keyTerm: 'helm template',
      description: 'The chart is rendered on your computer, so you can read every manifest it will send.',
    },
    'install-your-chart': {
      camera: { position: [2, 5.5, 8.5], target: [2.5, 0.6, 0] },
      highlight: ['release'],
      keyTerm: 'Install your chart',
      description: 'A platform appears on the right, the release cafe, with two teal café Pods on it.',
    },
    'how-it-fits': {
      camera: { position: [0, 7.5, 11.5], target: [0, 0.8, 0] },
      highlight: ['manifests', 'chart', 'lint', 'release'],
      keyTerm: 'Create, move in, lint, install',
      description:
        'Everything together: the manifests went into a chart made with helm create, helm lint checked it, and helm install made the release.',
    },
  },
  hotspots: [],
});
