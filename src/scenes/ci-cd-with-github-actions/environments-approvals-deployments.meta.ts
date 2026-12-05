import { defineSceneMeta } from '../../lib/scene/types';

/**
 * CI/CD with GitHub Actions · Environments, Approvals & Deployments — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. On the left, a slate pipeline strip holds a teal image block. Two
 * platforms stand to the right: staging, then production, each on a violet environment base. Each gets a violet key
 * (its DEPLOY_TOKEN), production gets a yellow barrier (its required reviewer), and the image travels to staging by
 * itself, then through the raised barrier to production once it is approved.
 */
export default defineSceneMeta({
  title:
    'A SHA-tagged image travels from the pipeline to a staging platform by itself, then waits at a yellow barrier in front of production until a reviewer approves, each environment holding its own key',
  fallback: {
    image: '/scenes/ci-cd-with-github-actions-environments-approvals-deployments.svg',
    alt: 'On the left, a slate strip labelled "pipeline: checks, image, push" holds a teal block labelled "image :eec4a85". An arrow leads right to a platform labelled staging on a violet base labelled "environment: staging", with a violet key labelled DEPLOY_TOKEN and a teal image block on it. A second arrow leads further right, through a raised yellow barrier labelled "required reviewer: approved", to a platform labelled production on a violet base labelled "environment: production", with its own violet key and a teal image block. A caption reads "the same image: staging by itself, production after approval".',
  },
  initial: {
    camera: { position: [0, 6, 13], target: [0.5, 0.8, 0] },
    description:
      'A floor with a pipeline strip on the left. The image the pipeline built sits on it, not yet deployed anywhere.',
  },
  steps: {
    'staging-and-production': {
      camera: { position: [1.5, 6, 12], target: [1.5, 0.6, 0] },
      highlight: ['platforms'],
      keyTerm: 'Deploy',
      description:
        'Two platforms appear on the right: staging, a practice copy only the team uses, and production, the real café. The same image will go to both.',
    },
    'github-environments': {
      camera: { position: [2, 5, 10], target: [2.5, 0.4, 0] },
      highlight: ['environments'],
      keyTerm: 'Environment',
      description:
        'A violet base slides under each platform: a GitHub environment, with a name, its own secrets and variables, and its own protection rules.',
    },
    'protection-rules': {
      camera: { position: [4.5, 4.5, 8.5], target: [4.2, 0.8, 0] },
      highlight: ['barrier'],
      keyTerm: 'Protection rules',
      description:
        "A yellow barrier drops in front of production: its required reviewer and its branch rule. Staging's way stays open.",
    },
    'environment-secrets': {
      camera: { position: [2.5, 4.5, 8.5], target: [2.5, 0.8, 0] },
      highlight: ['keys'],
      keyTerm: 'Environment secret',
      description:
        "A violet key appears on each platform: each environment's own DEPLOY_TOKEN. A job can only pick up the key of the environment it names.",
    },
    'the-deploy-job': {
      camera: { position: [-1, 5, 10], target: [-1.5, 0.8, 0] },
      highlight: ['image', 'staging-image'],
      keyTerm: 'Deploy job',
      description:
        'The teal image travels from the pipeline to staging by itself: the pretend deploy job checks for its key, prints the image it deploys, and writes a summary.',
    },
    'staging-then-production': {
      camera: { position: [3, 5, 10], target: [3, 0.8, 0] },
      highlight: ['barrier', 'waiting-image'],
      keyTerm: 'needs: deploy-staging',
      description:
        'A second copy of the image moves towards production and stops at the yellow barrier. It needs staging to succeed, and it waits for a reviewer.',
    },
    'approve-the-deploy': {
      camera: { position: [4.5, 4.5, 9], target: [4.5, 0.8, 0] },
      highlight: ['barrier', 'production-image'],
      keyTerm: 'Approve and deploy',
      description:
        'The barrier lifts: a reviewer approved. The image rolls onto production, and the production job can now read its key.',
    },
    'when-it-goes-wrong': {
      camera: { position: [0, 6, 13], target: [0.5, 0.8, 0] },
      highlight: ['platforms'],
      keyTerm: 'Rollback',
      description:
        'The whole road again: a failure on staging never reaches production, and re-running an older run sends its older image down the same road.',
    },
  },
  hotspots: [],
});
