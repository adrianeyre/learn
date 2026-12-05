import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Helm & GitOps · What Is GitOps? — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A cluster platform runs the café. First three laptops push changes in; then Git appears as the
 * source of truth, the push beams go, and an orange tool inside the cluster pulls from Git. A pink Pod appears as
 * drift, and a ring of observe, compare and act blocks around the tool removes it.
 */
export default defineSceneMeta({
  title:
    'Three laptops pushing changes into a cluster, replaced by a GitOps tool inside the cluster that pulls from Git, the source of truth, and runs a loop that removes drift',
  fallback: {
    image: '/scenes/helm-and-gitops-what-is-gitops.svg',
    alt: 'Two panels. First, "Push": three laptops on the left, each with an arrow labelled "helm upgrade" pointing into a cluster on the right that runs a teal café Pod and a pink extra Pod labelled "drift: nobody notices". A note says "every laptop holds the cluster\'s keys". Second, "Pull": a teal block labelled "Git: source of truth" at the top, with a person merging a pull request into it. Below, a cluster holds an orange block labelled "GitOps tool" with an arrow up to Git labelled "pulls", and a loop of three small blocks around it labelled "observe", "compare" and "act". The cluster runs one teal café Pod, and the pink Pod is crossed out.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
    description: 'An empty floor, ready for the café’s cluster and the people who change it.',
  },
  steps: {
    'who-runs-helm': {
      camera: { position: [-0.5, 6, 9.5], target: [-0.5, 0.4, 0.4] },
      highlight: ['push', 'cluster'],
      keyTerm: 'Who deploys?',
      description:
        'A slate platform on the right is the cluster, running a teal café Pod. Three laptops on the left each send a beam into it: three people, each changing the cluster from their own computer.',
    },
    'git-source-of-truth': {
      camera: { position: [-1, 5, 6], target: [-1.2, 0.6, -2] },
      highlight: ['git'],
      keyTerm: 'Source of truth',
      description:
        'A teal block rises at the back: the Git repository. It holds the files that say what the cluster should run, and the history of every change to them.',
    },
    'push-deployment': {
      camera: { position: [-3, 5, 7], target: [-1.8, 0.3, 0.4] },
      highlight: ['push'],
      keyTerm: 'Push',
      description:
        'The laptops’ beams glow: each one pushes changes into the cluster from outside, so each laptop needs the cluster’s keys. Git sits at the back, and nothing makes the cluster match it.',
    },
    'pull-deployment': {
      camera: { position: [1, 6, 8], target: [0.8, 0.4, -1] },
      highlight: ['tool', 'git'],
      keyTerm: 'Pull',
      description:
        'The laptops and their beams are gone. An orange block appears inside the cluster, the GitOps tool, with a beam reaching out to Git: it pulls the files itself.',
    },
    drift: {
      camera: { position: [4, 5, 7], target: [2.8, 0.4, 0.8] },
      highlight: ['drift'],
      keyTerm: 'Drift',
      description:
        'A pink Pod appears beside the café’s teal Pod. Someone scaled the café by hand, so the cluster no longer matches Git.',
    },
    'reconciliation-loops': {
      camera: { position: [3, 5.5, 6], target: [1.6, 0.3, -0.2] },
      highlight: ['loop', 'tool'],
      keyTerm: 'Reconciliation loop',
      description:
        'Three small blocks circle the orange tool: observe, compare, act. On its next turn the loop spots the pink Pod, and it disappears. The cluster matches Git again.',
    },
    'how-it-fits': {
      camera: { position: [0.5, 7.5, 11], target: [0.6, 0.4, -0.4] },
      highlight: ['git', 'tool', 'loop', 'cluster'],
      keyTerm: 'Git, pull, reconcile',
      description:
        'Everything together: Git at the back holds the truth, the tool inside the cluster pulls from it, and its loop keeps the cluster matching. Nobody outside pushes any more.',
    },
  },
  hotspots: [],
});
