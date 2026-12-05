import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Helm & GitOps · Rollbacks & Drift — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A teal Git block at the back holds a stack of commit cards. A pink card (the bad release) lands
 * on top, the dev platform's Pod turns pink, and a pink "stuck" block sits on the orange Argo CD block. A teal revert
 * card lands on top of the pink one; once the stuck block is cleared (terminate-op), dev's Pod turns teal again. On
 * the prod platform, two extra pink Pods appear when it's scaled by hand (drift), then vanish when it's synced. For
 * the last idea, a violet stack of Helm revision cards stands beside Git, dimmed, because Argo CD's environments
 * have no Helm release.
 */
export default defineSceneMeta({
  title:
    'A bad release reaching dev and rolled back by a git revert, a stuck sync cleared by Argo CD, and drift on prod detected and healed by a sync',
  fallback: {
    image: '/scenes/helm-and-gitops-rollbacks-drift.svg',
    alt: 'At the top, a teal block labelled "Git: main" with a stack of commit cards; the top two are a pink card "dev: learn-cafe 1.2" and, above it, a teal card "Revert". In the middle, an orange block labelled "Argo CD", with a crossed-out pink note "stuck sync: argocd app terminate-op cafe-dev". Below, a platform labelled "cafe-dev" with one teal Pod marked 1.1, and a platform labelled "cafe-prod" with three teal Pods and two dashed pink outlines marked "scaled by hand: OutOfSync, then argocd app sync". To one side, a faded violet stack labelled "helm rollback: only for releases Helm installed".',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
    description:
      'Dev and prod both run café 1.1, deployed by Argo CD from the commits in your Git repository. All is Synced and Healthy.',
  },
  steps: {
    'two-kinds-of-trouble': {
      camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
      highlight: ['git', 'argo', 'dev', 'prod'],
      keyTerm: 'Bad releases and drift',
      description:
        'Git, Argo CD and both platforms light up. Trouble comes from two places: a bad change in Git, or a change made to the cluster behind Git’s back.',
    },
    'bad-release': {
      camera: { position: [-2.5, 6, 9], target: [-1.5, 0.6, 0] },
      highlight: ['bad-commit', 'dev'],
      keyTerm: 'A bad release',
      description:
        'A pink commit card, dev: learn-cafe 1.2, lands on the Git stack. Argo CD syncs it, and the dev Pod turns pink: the image 1.2 was never built, so it can’t start.',
    },
    'roll-back-with-git': {
      camera: { position: [-1, 6.5, 8.5], target: [-0.5, 0.9, -1] },
      highlight: ['revert-commit', 'stuck'],
      keyTerm: 'git revert',
      description:
        'A teal revert card lands on top of the pink one: Git is back to 1.1. But a pink block sits on Argo CD: it is still busy retrying the bad commit, so dev’s Pod stays pink.',
    },
    'stuck-sync': {
      camera: { position: [-2, 6, 8.5], target: [-1, 0.5, 0.5] },
      highlight: ['argo', 'dev'],
      keyTerm: 'argocd app terminate-op',
      description:
        'The pink block on Argo CD vanishes: the stuck sync is stopped. Argo CD syncs the revert, and dev’s Pod turns teal again.',
    },
    'what-is-drift': {
      camera: { position: [2.5, 6, 9], target: [2, 0.5, 1.5] },
      highlight: ['drift'],
      keyTerm: 'Drift',
      description:
        'Two pink Pods appear on the prod platform: somebody scaled it to 5 by hand. Git still says 3, so the live state has drifted.',
    },
    'detect-and-heal-drift': {
      camera: { position: [2.5, 5.5, 8], target: [2.5, 0.5, 2] },
      highlight: ['argo', 'prod'],
      keyTerm: 'OutOfSync, diff and sync',
      description:
        'Argo CD marks prod OutOfSync and shows the difference. A sync puts Git’s state back, and the two pink Pods vanish: three Pods again.',
    },
    'helm-rollback-or-git-revert': {
      camera: { position: [-3, 6, 9], target: [-3, 0.8, -1.5] },
      highlight: ['helm', 'git'],
      keyTerm: 'helm rollback or git revert',
      description:
        'A violet stack of Helm revision cards stands beside Git, faded: Argo CD makes no Helm release, so there is nothing for helm rollback to use. With GitOps, the history that counts is Git’s.',
    },
    'how-it-fits': {
      camera: { position: [0, 7.5, 11.5], target: [0, 0.8, 0] },
      highlight: ['git', 'revert-commit', 'argo', 'dev', 'prod'],
      keyTerm: 'Git is the way back',
      description:
        'Everything together: the bad commit and its revert in Git, Argo CD clear and synced, dev back on 1.1, and prod back to the three Pods Git asks for.',
    },
  },
  hotspots: [],
});
