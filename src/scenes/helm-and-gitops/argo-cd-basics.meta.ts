import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Helm & GitOps · Argo CD Basics — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. An orange argocd platform with the repo server, the application controller and the API server;
 * a teal Git block holding the café chart and two Application cards, joined to Argo CD by a beam; and dev and prod
 * platforms filled with the café's Pods, prod with Redis too. A pink drift Pod appears in dev on the self-heal Step.
 */
export default defineSceneMeta({
  title:
    'Argo CD installed in its own namespace, reading the café chart and two Applications from Git, and syncing dev and prod, with dev healing a change made by hand',
  fallback: {
    image: '/scenes/helm-and-gitops-argo-cd-basics.svg',
    alt: 'On the left, a teal block labelled "Git: cafe-gitops" holding a violet chart labelled "charts/learn-cafe" and two yellow cards labelled "apps/cafe-dev.yaml" and "apps/cafe-prod.yaml". An arrow labelled "reads" goes from Git to an orange platform in the middle labelled "argocd namespace", which holds three blocks: "repo server", "application controller" and "API server". Arrows labelled "syncs" go from the application controller to two platforms on the right: "cafe-dev" with one teal café Pod, labelled "Synced, Healthy, selfHeal", and "cafe-prod" with three teal café Pods and a pink Redis Pod, labelled "Synced, Healthy". A note under dev says "scaled to 3 by hand: put back to 1".',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
    description: 'An empty floor, ready for Argo CD, a Git repository and the café’s two environments.',
  },
  steps: {
    'meet-argo-cd': {
      camera: { position: [-0.5, 5, 7.5], target: [-0.6, 0.3, 1.2] },
      highlight: ['argocd'],
      keyTerm: 'Argo CD',
      description: 'An orange platform appears: the argocd namespace, where Argo CD will run, inside the cluster.',
    },
    'install-argo-cd': {
      camera: { position: [-0.5, 4.5, 6.5], target: [-0.6, 0.5, 1.4] },
      highlight: ['argocd', 'controller'],
      keyTerm: 'install.yaml',
      description:
        'Three blocks rise on the platform: the repo server, the violet application controller in the middle, and the API server. Argo CD is installed and running.',
    },
    'push-your-repository': {
      camera: { position: [-4, 5, 5], target: [-3.6, 0.7, -1.8] },
      highlight: ['git'],
      keyTerm: 'Git host',
      description:
        'A teal block rises at the back left: cafe-gitops on a Git host, with the violet café chart on top. Argo CD can reach it there.',
    },
    'what-is-an-application': {
      camera: { position: [-3, 5.5, 6], target: [-2.4, 0.8, -0.4] },
      highlight: ['applications'],
      keyTerm: 'Application',
      description:
        'Two yellow cards stand beside the chart: the Applications for dev and prod. An orange beam joins Git to the repo server, which will read them.',
    },
    'sync-the-cafe': {
      camera: { position: [3, 6, 8.5], target: [2.6, 0.4, 0.6] },
      highlight: ['dev', 'prod'],
      keyTerm: 'Sync',
      description:
        'On the right, two platforms fill up: dev with one teal café Pod, prod with three café Pods and a pink Redis Pod. Argo CD rendered the chart from Git and synced both.',
    },
    'self-heal': {
      camera: { position: [4.5, 4.5, 4], target: [3.4, 0.4, -0.6] },
      highlight: ['dev', 'drift', 'controller'],
      keyTerm: 'Self-heal',
      description:
        'A pink Pod appears beside dev’s café Pod: someone scaled dev by hand. The application controller notices and, because dev self-heals, syncs it back to one Pod within seconds.',
    },
    'how-it-fits': {
      camera: { position: [0, 7.5, 11.5], target: [0, 0.5, 0.2] },
      highlight: ['git', 'applications', 'controller', 'dev', 'prod'],
      keyTerm: 'Git to Pods',
      description:
        'Everything together: Git holds the chart and the Applications, Argo CD reads them and syncs, and dev and prod run exactly what Git says.',
    },
  },
  hotspots: [],
});
