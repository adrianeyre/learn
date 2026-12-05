import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Helm & GitOps · Charts, Releases & Repositories — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. A violet chart box sits in the middle. On the left, a slate shelf (a classic chart
 * repository) holds chart boxes and a yellow index card; on the right, a teal registry block holds charts beside
 * image blocks. In front, two platforms are releases of the chart; beside the first, small cards stack up, one
 * per revision.
 */
export default defineSceneMeta({
  title:
    'A Helm chart published in a classic repository and an OCI registry, installed twice as two releases, with a stack of revisions growing beside one of them',
  fallback: {
    image: '/scenes/helm-and-gitops-charts-releases-repositories.svg',
    alt: 'A violet box in the middle labelled "chart: Chart.yaml, values.yaml, templates/", with a small tag "version 6.17.0". On the left, a shelf labelled "chart repository" holding three chart boxes and a yellow card labelled "index.yaml". On the right, a teal block labelled "OCI registry" holding a chart box beside two image boxes. Arrows lead from the chart down to two platforms labelled "release menu-board" and "release till-screen". Beside menu-board, two cards are stacked: a yellow one labelled "revision 1" and an orange one on top labelled "revision 2 (deployed)".',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
    description: 'An empty floor, ready for the four words Helm is built on.',
  },
  steps: {
    'what-is-a-chart': {
      camera: { position: [0, 5, 7.5], target: [0, 0.8, -0.5] },
      highlight: ['chart'],
      keyTerm: 'Chart',
      description:
        'A violet box appears in the middle: a chart. Three thin layers sit on top of it, for Chart.yaml, values.yaml and the templates folder.',
    },
    'chart-versions': {
      camera: { position: [1, 5, 7], target: [0.3, 1, -0.5] },
      highlight: ['version-tag'],
      keyTerm: 'version and appVersion',
      description:
        'A small yellow tag hangs on the chart: its own version. Inside, a teal block is the app it installs, with an appVersion of its own.',
    },
    'chart-repositories': {
      camera: { position: [-3, 5.5, 8.5], target: [-3, 0.8, -1] },
      highlight: ['repository', 'index'],
      keyTerm: 'Chart repository',
      description:
        'On the left, a slate shelf holds several chart boxes, and a yellow card stands in front of them: the index.yaml that lists every chart and version on the shelf.',
    },
    'oci-registries': {
      camera: { position: [3, 5.5, 8.5], target: [3, 0.8, -1] },
      highlight: ['registry'],
      keyTerm: 'OCI registry',
      description:
        'On the right, a teal registry block holds a violet chart box right beside two slate image boxes: charts and images, stored the same way, with no index card.',
    },
    releases: {
      camera: { position: [0, 6, 9.5], target: [0, 0.4, 1.5] },
      highlight: ['release-a', 'release-b'],
      keyTerm: 'Release',
      description:
        'Two platforms appear in front of the chart: menu-board and till-screen. Each is one install of the same chart, with its own Pods.',
    },
    revisions: {
      camera: { position: [-2.5, 5, 8], target: [-1.8, 0.8, 1.5] },
      highlight: ['revisions'],
      keyTerm: 'Revision',
      description:
        'Beside menu-board, small cards stack up, one for each change: a yellow card for the install, then an orange one for the upgrade. Only the top card is deployed; the one below is kept for rollbacks.',
    },
    'how-it-fits': {
      camera: { position: [0, 7.5, 11.5], target: [0, 0.8, 0] },
      highlight: ['chart', 'repository', 'registry', 'release-a', 'release-b', 'revisions'],
      keyTerm: 'Package, publish, install, change',
      description:
        'Everything together: the chart is published on the shelf and in the registry, installed as two releases, and each change to a release adds a revision.',
    },
  },
  hotspots: [],
});
