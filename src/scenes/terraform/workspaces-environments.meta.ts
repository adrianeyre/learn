import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Terraform · Workspaces & Environments — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    'One set of code making two cafés through two workspaces in one state database, beside a prod folder with its own code and its own state',
  fallback: {
    image: '/scenes/terraform-workspaces-environments.svg',
    alt: 'Two halves. Left, "Workspaces": one yellow sheet of code feeds two cafés, "default" (cafe-menu on 8080) and "dev" (cafe-dev-menu on 8180). Both states sit as two rows in one teal state database. A note says "same code, one backend: which one am I in?". Right, "Separate folders": two folders, envs/dev (port 8380) and envs/prod, each with its own yellow sheet of code and its own state. Both call one shared violet module. The prod folder has an orange padlock, labelled "own permissions", and its café, cafe-prod-folder-menu, is on 8480. A note says "own code, own state: clear in reviews".',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.5, 0] },
    description:
      "The café's code, a yellow sheet, on the left, and a grey state database at the back. Right now there's one café, made from that code, with one state.",
  },
  steps: {
    'why-environments': {
      camera: { position: [-1, 6, 11], target: [-1, 0.6, 0] },
      highlight: ['cafe-default', 'cafe-dev'],
      keyTerm: 'Environment',
      description:
        'Two cafés stand side by side: dev, for trying changes, and the real one that customers use. Each needs its own state, so changing one can never change the other.',
    },
    'workspace-aware-code': {
      camera: { position: [-3, 5, 8], target: [-3, 0.8, 0] },
      highlight: ['code', 'cafe-default'],
      keyTerm: 'terraform.workspace',
      description:
        'The code makes the café in the default workspace, with the plain names: cafe-menu on port 8080. Its state is one row in the state database.',
    },
    'a-dev-workspace': {
      camera: { position: [-2, 5.5, 9], target: [-2, 0.8, -0.5] },
      highlight: ['cafe-dev', 'state-dev'],
      keyTerm: 'Workspace',
      description:
        'A dev workspace adds a second row to the same database, and the same code makes a second café beside the first: cafe-dev-menu on port 8180. Nothing on screen shows which workspace you are in.',
    },
    'separate-folders': {
      camera: { position: [3, 5.5, 9], target: [3, 0.8, 0] },
      highlight: ['prod-folder', 'module', 'cafe-prod'],
      keyTerm: 'Separate folders',
      description:
        'On the right, a prod folder with its own code and its own state calls the same shared module, and makes its own café on port 8480. An orange padlock means prod can have its own permissions.',
    },
    'tidy-up': {
      camera: { position: [0, 7, 12], target: [0, 0.5, 0] },
      highlight: ['database'],
      keyTerm: 'Destroy each one',
      description:
        "Each café sinks away, one state at a time, and the dev workspace's row leaves the database. Only the default workspace, which can't be deleted, is left, empty.",
    },
    'which-to-choose': {
      camera: { position: [0, 7.5, 12.5], target: [0, 0.5, 0] },
      highlight: ['code', 'prod-folder'],
      keyTerm: 'Choose',
      description:
        'Both ways side by side. Workspaces: one sheet of code, one backend, easy to switch and easy to get wrong. Folders: their own code, state and permissions, clear in every review.',
    },
  },
  hotspots: [],
});
