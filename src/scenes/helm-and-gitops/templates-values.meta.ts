import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Helm & GitOps · Templates & Values — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. In the middle, a violet template sheet has yellow gaps in it. On the left, values cards stack
 * up: values.yaml at the bottom, then values-dev.yaml or values-prod.yaml on top. A teal helpers block sits behind
 * the template. On the right, the rendered output: a dev platform with one Pod, and a prod platform with three.
 */
export default defineSceneMeta({
  title:
    "The café's templates, with gaps filled from values.yaml and a dev or prod values file, rendered into a small dev environment and a bigger prod one",
  fallback: {
    image: '/scenes/helm-and-gitops-templates-values.svg',
    alt: 'In the middle, a violet sheet labelled "templates/deployment.yaml" with yellow gaps such as "replicas: {{ .Values.replicaCount }}", and behind it a teal block labelled "_helpers.tpl: fullname, labels, image". On the left, two stacked cards: a wide grey one at the bottom labelled "values.yaml (defaults)" and narrower ones on top labelled "values-dev.yaml" and "values-prod.yaml". An arrow labelled "helm template" leads right to two platforms: "cafe-dev" with one teal Pod, and "cafe-prod" with three teal Pods.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
    description: "An empty floor, ready for the café's templates.",
  },
  steps: {
    'templates-have-gaps': {
      camera: { position: [0, 4.5, 6.5], target: [0, 1, 0] },
      highlight: ['template', 'gaps'],
      keyTerm: 'Template',
      description: 'A violet sheet stands in the middle: a manifest with yellow gaps where values will go.',
    },
    'values-yaml': {
      camera: { position: [-2, 4.5, 7], target: [-2.5, 0.6, 0] },
      highlight: ['defaults'],
      keyTerm: 'values.yaml',
      description: 'A wide grey card appears on the left: values.yaml, the defaults that fill every gap.',
    },
    'helm-template': {
      camera: { position: [1, 5.5, 8.5], target: [1, 0.8, 0] },
      highlight: ['template', 'dev'],
      keyTerm: 'helm template',
      description:
        'The gaps fill in and the finished YAML lands on a platform on the right, all on your computer, without touching the cluster.',
    },
    'functions-and-pipelines': {
      camera: { position: [0, 4, 6], target: [0, 1.2, 0] },
      highlight: ['gaps'],
      keyTerm: 'Functions and pipelines',
      description: 'The yellow gaps glow: each value passes through functions such as quote and nindent on its way in.',
    },
    'if-and-with': {
      camera: { position: [0, 4.5, 6.5], target: [0, 1, 0] },
      highlight: ['optional'],
      keyTerm: 'if and with',
      description: 'An orange block on the sheet appears or vanishes as a value turns that part on or off.',
    },
    helpers: {
      camera: { position: [0.5, 5, 5.5], target: [0, 1, -1] },
      highlight: ['helpers'],
      keyTerm: 'Helpers',
      description:
        "A teal block behind the sheet holds the chart's helpers: the name, labels and image that every template shares.",
    },
    'dev-and-prod-values': {
      camera: { position: [0, 6, 10], target: [0, 0.6, 0] },
      highlight: ['env-values', 'dev', 'prod'],
      keyTerm: 'values-dev.yaml and values-prod.yaml',
      description:
        'Small cards for dev and prod sit on top of the defaults. The same template renders a dev platform with one Pod and a prod platform with three.',
    },
    'how-it-fits': {
      camera: { position: [0, 7.5, 11.5], target: [0, 0.8, 0] },
      highlight: ['template', 'helpers', 'defaults', 'env-values', 'dev', 'prod'],
      keyTerm: 'Templates + values = manifests',
      description:
        'Everything together: templates and helpers, filled from the defaults and one environment file, make each environment.',
    },
  },
  hotspots: [],
});
