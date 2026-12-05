import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Terraform · Drift, Import & Refactoring — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title:
    "Keeping the café's code, Terraform's state and the real containers in line through drift, an import and a rename",
  fallback: {
    image: '/scenes/terraform-drift-import-refactoring.svg',
    alt: 'Three panels. First, "Drift": the code card says restart no, but the real menu container, out of line and marked restart always, no longer matches; a magnifying glass labelled plan -refresh-only spots it. Second, "Import": the orange till, made by hand, is pulled by an import block into the box of things Terraform manages, and a new page is added to the slate state book. Third, "Moved": the specials container stays exactly where it is while its label slides from specials to specials_board, with an arrow labelled moved, and nothing is destroyed. Underneath, a line says state rm forgets, it does not destroy.',
  },
  initial: {
    camera: { position: [0, 6.5, 10], target: [0, 0.6, 0] },
    description:
      "The café's teal containers stand in a row: the menu, the specials page and the orders store. On the left, a white code card and a slate state book both describe them, and all three agree.",
  },
  steps: {
    'when-reality-changes': {
      camera: { position: [0.5, 5.5, 8.5], target: [0, 0.6, 0] },
      highlight: ['menu'],
      keyTerm: 'Drift',
      description:
        'Someone changes the menu container by hand: it steps out of line and turns pink. The code card and the state book still describe it as it was, so reality has drifted away from both.',
    },
    'spot-drift-with-refresh-only': {
      camera: { position: [-0.5, 5, 7.5], target: [-0.5, 0.8, 0] },
      highlight: ['scanner', 'menu'],
      keyTerm: 'plan -refresh-only',
      description:
        'A yellow scanning bar, terraform plan -refresh-only, stops over the pink menu container: it has found the change without touching anything. Now the team decides whether to put it back with an apply, or keep it by changing the code.',
    },
    'import-with-an-import-block': {
      camera: { position: [2, 6, 8.5], target: [2, 0.6, 0] },
      highlight: ['till', 'state-page'],
      keyTerm: 'Import block',
      description:
        'The orange till, made by hand long ago, stood outside the café. An import block draws it into the row, the same container, not a new one, and a new page slides into the state book.',
    },
    'review-generated-config': {
      camera: { position: [-2.5, 5.5, 8], target: [-2.5, 1, 0] },
      highlight: ['generated'],
      keyTerm: 'Review generated code',
      description:
        "Beside the white code card stands a tall, see-through orange stack: Terraform's generated first draft of the till, 57 arguments long. The team keeps only the neat white card, with three arguments, because the tall draft would have replaced the till.",
    },
    'rename-with-moved': {
      camera: { position: [0.5, 5.5, 8], target: [0.5, 0.8, 0] },
      highlight: ['specials', 'label'],
      keyTerm: 'moved block',
      description:
        'The specials container stays exactly where it is. Only its violet label slides along to a new post, specials_board: a moved block changes the address in the state, and nothing is destroyed or made again.',
    },
    'terraform-state-commands': {
      camera: { position: [-2, 5.5, 8.5], target: [-1.5, 0.8, 0] },
      highlight: ['state-page', 'till'],
      keyTerm: 'terraform state',
      description:
        "The till's page lifts out of the state book, as terraform state rm does, but the orange till itself keeps standing in the row: Terraform has forgotten it, not destroyed it.",
    },
  },
  hotspots: [],
});
