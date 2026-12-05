import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Terraform · Variables, Outputs & Locals — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café's Terraform code with its values moved out into input variables, a validation gate, locals inside the code, an output, and a weekend .tfvars file",
  fallback: {
    image: '/scenes/terraform-variables-outputs-locals.svg',
    alt: 'Three panels. First, "Hard-coded": a grey slab labelled main.tf with three yellow values sitting on it, the name, the port 8080 and the menu, and an arrow to an orange menu container with a short cream page on top. Second, "Variables, locals, outputs": the three yellow values now stand on purple stands to the left of main.tf, labelled cafe_name, menu_port and menu; a gate on the port\'s path lets 8080 through but stops a red 80 with a cross; inside main.tf sit a teal local labelled prefix and a cream local labelled menu_page; to the right, the orange container has a pink output tag reading menu_url = http://localhost:8080. Third, "weekend.tfvars": a cream card labelled weekend.tfvars stands to the left of the stands and sets a new name and menu, and the container now has a taller page with five items.',
  },
  initial: {
    camera: { position: [0, 6.5, 11], target: [0, 0.6, 0] },
    description:
      "A grey slab, the café's Terraform code in main.tf, and to its right an orange container: the menu page Terraform makes from it.",
  },
  steps: {
    'why-variables': {
      camera: { position: [0.5, 5, 8.5], target: [0.8, 0.6, 0] },
      highlight: ['values'],
      keyTerm: 'Hard-coded',
      description:
        "Three yellow values sit right on top of the code: the café's name, the port 8080 and the menu. They're hard-coded, so changing any of them means editing the code.",
    },
    'input-variables': {
      camera: { position: [-1.5, 6, 10], target: [-1.5, 0.6, 0] },
      highlight: ['stands', 'values'],
      keyTerm: 'Input variable',
      description:
        'The three values lift off the code and move to purple stands on its left: the input variables cafe_name, menu_port and menu. The code now uses var.menu_port and friends, so the values can change without touching it.',
    },
    validation: {
      camera: { position: [-3, 4.5, 7], target: [-3, 0.7, 0] },
      highlight: ['gate', 'bad-value'],
      keyTerm: 'Validation',
      description:
        "A gate stands on the port's path into the code. 8080 has passed through, but a red 80 waits outside it: the validation rule only lets ports from 1024 to 65535 in, so Terraform stops before planning any change.",
    },
    locals: {
      camera: { position: [0.5, 5.5, 7], target: [0, 0.8, 0] },
      highlight: ['locals'],
      keyTerm: 'Local',
      description:
        'Two blocks appear inside the code: a teal prefix, "cafe", used in every name, and a cream menu_page, filled in from the name and menu by templatefile. Locals are worked out inside the code and can\'t be set from outside.',
    },
    outputs: {
      camera: { position: [3, 5, 8.5], target: [2.6, 0.6, 0.6] },
      highlight: ['output'],
      keyTerm: 'Output',
      description:
        'After apply, a pink tag appears in front of the menu container: the menu_url output, http://localhost:8080. Terraform prints it after every apply and keeps it in the state for terraform output.',
    },
    'tfvars-files': {
      camera: { position: [-1, 7, 12.5], target: [-0.5, 0.6, 0] },
      highlight: ['tfvars', 'weekend-page'],
      keyTerm: '.tfvars file',
      description:
        "A cream card, weekend.tfvars, slides in at the far left and sets a new name and a longer menu. Terraform replaces the menu container with one serving a taller page of five items, and the port keeps its default. The code didn't change at all.",
    },
  },
  hotspots: [],
});
