import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Terraform · What Is Infrastructure as Code? — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café's menu page made three ways, by clicking, by a script and by code, and Terraform turning the code into the real thing",
  fallback: {
    image: '/scenes/terraform-what-is-infrastructure-as-code.svg',
    alt: "Three panels. First, The imperative way: four orange steps in a staircase, the script, lead to a teal container, the café's menu page, and a second pink container beside it is crossed out, because running the script twice fails. Second, The declarative way: a violet file, main.tf, feeds a yellow Terraform block, which reaches the same teal container through a small teal plug, the Docker provider, and a grey cloud through an orange plug, the AWS provider. Third, Two tools, one file: the violet file feeds two engines side by side, a yellow one labelled Terraform, BSL 1.1, and a teal one labelled OpenTofu, MPL 2.0.",
  },
  initial: {
    camera: { position: [0, 5.5, 11], target: [0, 1, 0] },
    description:
      "A teal block at the back is the café's menu page, a container running nginx. In front of it are three ways to make it: a slate screen to click on, a staircase of orange steps, and a violet file.",
  },
  steps: {
    'clicking-typing-code': {
      camera: { position: [0, 5.5, 11], target: [0, 1, 0] },
      highlight: ['console', 'script', 'code'],
      keyTerm: 'Infrastructure as code',
      description:
        'Three ways to make the same menu page: the slate screen on the left is clicking, the orange staircase is a script of commands, and the violet file on the right is code that describes the result.',
    },
    'get-set-up': {
      camera: { position: [0, 4, 7.5], target: [0, 0.8, 2] },
      highlight: ['tools'],
      keyTerm: 'Practice Repository',
      description:
        "A slate laptop sits at the front. Three cubes rise from it: orange for Git, teal for Docker and violet for Terraform, everything you need to build the café's practice repository.",
    },
    'imperative-script': {
      camera: { position: [-4, 4.5, 8], target: [-1.5, 1, -1] },
      highlight: ['script', 'clash'],
      keyTerm: 'Imperative',
      description:
        'The orange staircase is the script: four steps, done in order. Run it a second time and a pink container bumps into the teal one, because a container called cafe-menu already exists.',
    },
    'declarative-code': {
      camera: { position: [4, 4.5, 8], target: [1.5, 1, -1] },
      highlight: ['code', 'menu'],
      keyTerm: 'Declarative',
      description:
        'The violet file, main.tf, only describes the result: one menu container on port 8080. The pink clash has gone. However many times you apply it, there is exactly one teal container.',
    },
    'where-terraform-fits': {
      camera: { position: [2, 6, 11], target: [1, 1, -1] },
      highlight: ['terraform', 'providers'],
      keyTerm: 'Providers',
      description:
        'A yellow block, Terraform, sits between the file and the real things. A small teal plug, the Docker provider, joins it to the menu container, and an orange plug, the AWS provider, joins it to a grey cloud.',
    },
    'licence-and-opentofu': {
      camera: { position: [3, 5, 9], target: [2, 1.2, 0] },
      highlight: ['terraform', 'opentofu'],
      keyTerm: 'OpenTofu',
      description:
        'A teal engine, OpenTofu, rises beside the yellow Terraform one. Both read the same violet file and use the same providers: OpenTofu is the open-source fork you can swap in.',
    },
  },
  hotspots: [],
});
