import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Terraform · Plan & Apply — Scene data (no Three.js): per-Step camera and descriptions, and the static fallback
 * picture.
 */
export default defineSceneMeta({
  title: "Terraform's everyday loop as six stepping stones, and the café it makes, reads and destroys",
  fallback: {
    image: '/scenes/terraform-plan-apply.svg',
    alt: 'Three panels. First, The everyday loop: six stepping stones in a row, init, fmt, validate, plan, apply and destroy, with a violet file whose three crooked layers have been lined up neatly. Second, The café: a teal menu container, and on a violet network slab an orange orders container next to a yellow volume holding the orders. Third, A risky plan: the same café, with the yellow volume and orange container outlined in pink and the label -/+ must be replaced, and a pale pink empty volume beside them, the replacement that would lose every order.',
  },
  initial: {
    camera: { position: [0, 6, 12], target: [0, 0.8, 0] },
    description:
      'Six stepping stones run along the front: init, fmt, validate, plan, apply and destroy. Behind them stands a violet file with three crooked layers, the untidy orders.tf, and an empty space for the café.',
  },
  steps: {
    'the-everyday-loop': {
      camera: { position: [0, 6, 12], target: [0, 0.8, 0] },
      highlight: ['loop'],
      keyTerm: 'The everyday loop',
      description:
        'The six stepping stones light up from left to right: init, fmt, validate, plan, apply and destroy. The first four are safe to run any time; only apply and destroy change real things.',
    },
    'init-and-fmt': {
      camera: { position: [-3, 4.5, 8], target: [-2.5, 0.8, 0] },
      highlight: ['init', 'fmt', 'file'],
      keyTerm: 'terraform fmt',
      description:
        "The first two stones, init and fmt, light up. The violet file's three crooked layers slide into line: fmt has tidied orders.tf without changing what it means.",
    },
    'validate-plan-apply': {
      camera: { position: [2, 5.5, 10], target: [1.5, 0.8, -2] },
      highlight: ['validate', 'plan', 'apply', 'cafe'],
      keyTerm: 'Saved plan',
      description:
        'validate, plan and apply light up, and the café rises at the back: a teal menu container, and on a violet network an orange orders container beside a yellow volume holding the orders. Six resources, exactly as the saved plan said.',
    },
    'read-a-plan': {
      camera: { position: [0, 4, 7], target: [0, 0.8, 1.5] },
      highlight: ['symbols'],
      keyTerm: 'Plan symbols',
      description:
        'Four small blocks stand in front, one for each symbol in a plan: teal for + create, yellow for ~ update in place, pink for - destroy, and orange for -/+ destroy and then create a replacement.',
    },
    'spot-the-risky-change': {
      camera: { position: [3, 4.5, 7], target: [2, 0.8, -2] },
      highlight: ['volume', 'orders'],
      keyTerm: 'Must be replaced',
      description:
        'The yellow volume and the orange orders container glow: renaming the volume means both must be replaced. A pale pink, empty volume appears beside them. Applying this would swap the full volume for an empty one.',
    },
    'back-and-destroy': {
      camera: { position: [0, 6, 12], target: [0, 0.8, -1] },
      highlight: ['destroy'],
      keyTerm: 'terraform destroy',
      description:
        'Back on your own branch the plan is empty, so the pale volume vanishes. Then the destroy stone lights up, you type yes, and the whole café sinks away, leaving nothing running.',
    },
  },
  hotspots: [],
});
