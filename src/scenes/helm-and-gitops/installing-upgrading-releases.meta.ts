import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Helm & GitOps · Installing & Upgrading Releases — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. A violet chart box on the left is installed onto a slate release platform in the
 * middle. On the right, revision cards stack up one per change: yellow for superseded, orange for the deployed one,
 * pink for a failed upgrade, and a last orange card on top for the rollback.
 */
export default defineSceneMeta({
  title:
    'A podinfo chart installed as the release menu-board, then upgraded, with one card per revision stacking up beside it, including a failed upgrade and a rollback',
  fallback: {
    image: '/scenes/helm-and-gitops-installing-upgrading-releases.svg',
    alt: 'On the left, a violet box labelled "chart podinfo 6.16.0 → 6.17.0". An arrow labelled "helm install / helm upgrade" leads to a grey platform in the middle labelled "release menu-board", holding two teal Pods. On the right, a stack of six cards, numbered from the bottom: revisions 1 to 4 are yellow and labelled superseded, revision 5 is pink and labelled failed, and revision 6 on top is orange and labelled "deployed: Rollback to 4". A curved arrow labelled "helm rollback menu-board 4" leads from revision 4 to revision 6.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
    description: 'An empty floor, with a chart ready to install.',
  },
  steps: {
    'install-a-release': {
      camera: { position: [-1.5, 5, 8], target: [-1.5, 0.6, 0] },
      highlight: ['chart', 'release'],
      keyTerm: 'helm install',
      description:
        'A violet chart box on the left is installed onto a slate platform in the middle: the release menu-board, with one teal Pod. A yellow card, revision 1, appears on the right.',
    },
    'check-a-release': {
      camera: { position: [0, 5.5, 8], target: [0, 0.6, 0] },
      highlight: ['release'],
      keyTerm: 'helm list and helm status',
      description: 'The release platform glows while you look at it: its name, namespace, revision and status.',
    },
    'upgrade-the-chart': {
      camera: { position: [1, 5.5, 8.5], target: [0.5, 0.8, 0] },
      highlight: ['chart', 'revisions'],
      keyTerm: 'helm upgrade',
      description:
        'The chart box moves up a version. A new card lands on the stack, revision 2, and the card below it fades from deployed to superseded.',
    },
    'upgrade-values': {
      camera: { position: [1, 5.5, 8.5], target: [0.5, 0.8, 0] },
      highlight: ['release', 'revisions'],
      keyTerm: 'Values on upgrade',
      description:
        'A second teal Pod joins the platform as replicaCount changes, and two more cards land on the stack: revisions 3 and 4.',
    },
    'read-history': {
      camera: { position: [3, 5, 7], target: [3, 1, 0] },
      highlight: ['revisions'],
      keyTerm: 'helm history',
      description:
        'The camera moves to the stack of cards on the right. Each card is one revision; only the top one is deployed.',
    },
    'roll-back': {
      camera: { position: [3, 5.5, 7.5], target: [3, 1.2, 0] },
      highlight: ['failed', 'rollback'],
      keyTerm: 'helm rollback',
      description:
        'A pink card lands on the stack: revision 5, a failed upgrade. Then an orange card goes on top, revision 6, a copy of revision 4. Nothing is removed from the stack.',
    },
    'safer-upgrades': {
      camera: { position: [0, 6, 9.5], target: [0, 0.8, 0] },
      highlight: ['release'],
      keyTerm: '--rollback-on-failure and --install',
      description:
        'The release platform glows: a failed upgrade can put it straight back, and upgrade --install makes it if it is not there yet.',
    },
    'how-it-fits': {
      camera: { position: [0, 7.5, 11.5], target: [0, 0.8, 0] },
      highlight: ['chart', 'release', 'revisions', 'failed', 'rollback'],
      keyTerm: 'Install, upgrade, history, rollback',
      description:
        'Everything together: the chart installed as one release, and a stack of revisions beside it, one for every install, upgrade and rollback.',
    },
  },
  hotspots: [],
});
