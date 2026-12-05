import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Terraform · Providers, Resources & State — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title: 'Code, state and the real world side by side, joined by the Docker provider',
  fallback: {
    image: '/scenes/terraform-providers-resources-state.svg',
    alt: 'Three columns. Code, on the left: a violet file, main.tf, with an orange block for the docker_image resource and a teal block for the docker_container resource, joined by a yellow line, the reference, and a small orange tab beside it, the lock file. State, in the middle: a yellow ledger, terraform.tfstate, with two rows, each joined by a line to a block in the code and to the real thing. Real world, on the right: a slate platform, Docker, holding the real orange image and the real teal cafe-menu container, reached through a small teal plug, the Docker provider.',
  },
  initial: {
    camera: { position: [0, 6, 12], target: [0, 1, 0] },
    description:
      'Three areas side by side. On the left, a violet file: the code. In the middle, an empty space for the state. On the right, a slate platform: Docker on your computer, with nothing on it yet.',
  },
  steps: {
    providers: {
      camera: { position: [2, 5, 10], target: [1.5, 0.8, 0] },
      highlight: ['provider', 'lock'],
      keyTerm: 'Provider',
      description:
        "A small teal plug, the Docker provider, joins Terraform to Docker's slate platform. terraform init downloaded it, and a small orange tab beside the file, the lock file, records its exact version.",
    },
    resources: {
      camera: { position: [-3, 4.5, 8], target: [-3.5, 0.8, 0] },
      highlight: ['resources', 'reference'],
      keyTerm: 'Resource',
      description:
        'In front of the violet file stand two resources: an orange block for the nginx image and a teal block for the menu container. A yellow line joins them: the container refers to the image, so the image is made first.',
    },
    apply: {
      camera: { position: [3, 5, 9], target: [3.5, 0.8, 0] },
      highlight: ['real'],
      keyTerm: 'terraform apply',
      description:
        "terraform apply makes them for real: an orange image and then a teal container, cafe-menu, appear on Docker's slate platform.",
    },
    state: {
      camera: { position: [0, 6, 10], target: [0, 0.8, 0] },
      highlight: ['state'],
      keyTerm: 'State',
      description:
        "A yellow ledger rises in the middle: terraform.tfstate. Each of its two rows links a resource's address in the code to the real thing's id on the right. That link is how Terraform knows what it made.",
    },
    'state-and-reality': {
      camera: { position: [2, 5.5, 10], target: [2, 0.8, 0] },
      highlight: ['state', 'real-container'],
      keyTerm: 'Refresh',
      description:
        "The real container was removed behind Terraform's back; a faded pink mark shows where it went. The next plan refreshed the state, saw it was missing and made a new teal container, so the real world matches the code again.",
    },
  },
  hotspots: [],
});
