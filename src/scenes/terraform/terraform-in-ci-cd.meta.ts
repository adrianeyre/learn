import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Terraform · Terraform in CI/CD — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    "A change to the café's Terraform passing through a pipeline's checks, a review and an approval before it is applied",
  fallback: {
    image: '/scenes/terraform-terraform-in-ci-cd.svg',
    alt: 'Three panels. First, "Pull request": a pink change card on a track passes three gates, fmt, validate and plan, and a yellow plan card rises above it for a reviewer to read. Second, "Merge": the card joins the main track and stops at a violet gate marked "Approve", where a person must approve the production environment; a key marked OIDC hangs beside it, standing for a short-lived token instead of stored keys. Third, "Apply": the pipeline applies exactly the saved plan, and the café\'s teal blocks stand up. Underneath, a line says one run at a time.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.4, 0] },
    description:
      "Two laptops on the left, pink and orange, point straight at the café's teal blocks on the right. In the middle, an empty track waits, with no gates on it yet.",
  },
  steps: {
    'why-run-terraform-in-ci': {
      camera: { position: [0, 7, 11], target: [0, 0.4, 0] },
      highlight: ['laptops', 'runner'],
      keyTerm: 'Pipeline',
      description:
        'Both laptops applied to the café directly, with nothing in between. Now the laptops step back, and a slate runner appears on the track: from now on, only the pipeline changes the café, the same way every time.',
    },
    'checks-on-every-pull-request': {
      camera: { position: [-2, 5.5, 8], target: [-2, 0.6, 0] },
      highlight: ['gate-fmt', 'gate-validate', 'change'],
      keyTerm: 'fmt -check and validate',
      description:
        'A pink change card, a pull request, rolls onto the track and through the first two gates, fmt and validate. Each gate is a check: an untidy file or a mistake would stop the card here.',
    },
    'plan-for-reviewers': {
      camera: { position: [-0.5, 6, 8], target: [-0.5, 1, 0] },
      highlight: ['gate-plan', 'plan'],
      keyTerm: 'Plan for reviewers',
      description:
        'The card passes the third gate, plan, and a yellow plan card rises above it. A reviewer reads the plan as well as the code before approving the pull request.',
    },
    'read-the-workflow': {
      camera: { position: [0, 9, 10], target: [0.5, 0, 0] },
      highlight: ['gate-fmt', 'gate-validate', 'gate-plan', 'gate-approve'],
      keyTerm: 'Workflow',
      description:
        'From above, the whole workflow: the check gates, the plan for pull requests, and after the merge, an approval gate and the apply. The card has merged and waits at the approval gate.',
    },
    'safe-apply-on-merge': {
      camera: { position: [2.5, 6, 9], target: [2.5, 0.8, 0] },
      highlight: ['gate-approve', 'key', 'cafe'],
      keyTerm: 'Apply on merge',
      description:
        "A short-lived OIDC key unlocks the cloud, someone approves the violet gate, and the pipeline applies exactly the saved plan. The café's blocks rise, made the same way every time, one run at a time.",
    },
  },
  hotspots: [],
});
