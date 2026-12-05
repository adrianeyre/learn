import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Terraform · Remote State & Locking — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    'Two laptops with their own state files, then one shared state database that locks while a teammate is applying, with the orders password kept out of the state',
  fallback: {
    image: '/scenes/terraform-remote-state-locking.svg',
    alt: 'Three panels. First, "A state file on each laptop": your purple laptop and Sam\'s purple laptop each hold a yellow state sheet, and the sheets don\'t match. Your sheet carries a pink tag saying "password". Second, "One shared state, locked": both laptops are joined by lines to a teal database in the middle holding a single yellow state sheet. An orange padlock sits on the database because Sam is applying, and your dashed line stops short with "wait: locked". Third, "Password kept out": the state sheet in the database holds only a path, "secrets/orders.conf", and the pink password tag sits in a folder on your own laptop.',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 0.6, 0] },
    description:
      "Two purple laptops: yours on the left and Sam's on the right. Both change the same café with the same Terraform code.",
  },
  steps: {
    'why-local-state-breaks': {
      camera: { position: [0, 5.5, 10], target: [0, 0.8, 0] },
      highlight: ['your-state', 'sams-state'],
      keyTerm: 'Local state',
      description:
        "Each laptop holds its own yellow state sheet. Sam's is shorter: it doesn't know about the menu page you made, so her plan and yours disagree.",
    },
    'secrets-in-state': {
      camera: { position: [-2.5, 4.5, 7.5], target: [-3, 1, 0] },
      highlight: ['secret'],
      keyTerm: 'Secret in state',
      description:
        'A pink tag lands on your state sheet: the orders password, in plain text. The screen showed "(sensitive value)", but the state still holds it.',
    },
    'a-remote-backend': {
      camera: { position: [0, 6, 10], target: [0, 1, -1] },
      highlight: ['database', 'shared-state'],
      keyTerm: 'Remote backend',
      description:
        'A teal database rises in the middle, and the state sheets leave both laptops. One shared state now sits in the database, and both laptops read and write it there.',
    },
    'keep-secrets-out': {
      camera: { position: [-1.5, 5, 8.5], target: [-1.5, 1, -0.5] },
      highlight: ['secret', 'secrets-folder'],
      keyTerm: 'Keep secrets out',
      description:
        "The pink password tag leaves the shared state and goes into a folder on your own laptop: secrets/orders.conf. The state only holds the file's path.",
    },
    locking: {
      camera: { position: [1.5, 5.5, 9], target: [1, 1, -1] },
      highlight: ['lock', 'your-request'],
      keyTerm: 'State lock',
      description:
        "Sam starts an apply, and an orange padlock settles on the database. Your plan, a small yellow block, stops short of the database: it can't take the lock until Sam has finished.",
    },
    's3-backend': {
      camera: { position: [0, 6, 10], target: [0, 1, -1] },
      highlight: ['bucket', 'lock-file'],
      keyTerm: 'S3 backend',
      description:
        'On AWS, the shared state lives in a slate S3 bucket instead. While someone is applying, a small orange lock file sits beside the state in the bucket.',
    },
  },
  hotspots: [],
});
