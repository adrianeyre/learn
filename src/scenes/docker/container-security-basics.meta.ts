import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Docker · Container Security Basics — Scene data (no Three.js): per-Step
 * camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A container image locked down: a non-root user, a small base image and layers scanned for vulnerabilities',
  fallback: {
    image: '/scenes/docker-container-security-basics.svg',
    alt: 'Three panels. Left: a container run by root, a large figure with many powers, next to one run by user 10001, a small figure with no powers inside a read-only box. Middle: the full Python base image, a tall stack of 468 packages, next to the slim one, a short stack of 88 packages. Right: a scanner bar passes over the image layers and flags two layers with known vulnerabilities; a secret key sits outside the image.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [0, 1.3, 0] },
    description:
      'An image as a stack of four layers on the floor: the operating system at the bottom, then Python, the libraries and the café app on top.',
  },
  steps: {
    'who-runs-it': {
      camera: { position: [2, 4.5, 6.5], target: [0, 2, 0] },
      highlight: ['user', 'powers'],
      keyTerm: 'Root user',
      description:
        'A big orange figure, root, stands on top of the stack, surrounded by four yellow cubes: the powers it can use. Anyone who breaks into the app gets all of them.',
    },
    'choose-the-user': {
      camera: { position: [2, 4.5, 6.5], target: [0, 2, 0] },
      highlight: ['user'],
      keyTerm: 'Non-root user',
      description:
        'The big orange root figure is replaced by a small teal figure: user 10001. It has far fewer rights, so a break-in gets far less.',
    },
    'fewer-powers': {
      camera: { position: [0, 5, 8.5], target: [0, 1.4, 0] },
      highlight: ['shell'],
      keyTerm: 'Capabilities',
      description:
        'The four yellow power cubes are gone, dropped with --cap-drop ALL. A see-through purple box now wraps the container: its files are read-only, so nothing inside can be changed.',
    },
    'small-base-image': {
      camera: { position: [-2.2, 5, 9.5], target: [-2.2, 1.5, 0] },
      highlight: ['base-layer', 'full-image'],
      keyTerm: 'Attack surface',
      description:
        'A tall grey ghost tower on the left is the full Python base image, with hundreds of packages. Beside it, the café stands on a thin slim base layer with far fewer.',
    },
    'no-secrets-in-images': {
      camera: { position: [2.5, 3.5, 6], target: [0.5, 1.5, 0] },
      highlight: ['secret'],
      keyTerm: 'Secret',
      description:
        "A yellow key sticks out of the café's top layer: a secret baked in with ENV. Anyone who has the image can pull it out.",
    },
    'scan-the-layers': {
      camera: { position: [3, 4.5, 7.5], target: [0.5, 1.2, 0] },
      highlight: ['scanner', 'findings'],
      keyTerm: 'Vulnerability scan',
      description:
        'The key has gone from the image. A purple scanner bar passes through the layers, and two orange flags mark layers with known vulnerabilities to fix by rebuilding on an updated base image.',
    },
  },
  hotspots: [
    {
      id: 'non-root-user',
      label: 'Non-root user',
      explanation:
        'The user the app runs as. USER 10001 in the Dockerfile, or --user when you run, means a break-in does not get root.',
      position: [0, 2.6, 0],
    },
    {
      id: 'base-image',
      label: 'Slim base image',
      explanation:
        'The bottom layers come from the base image. A slim, pinned image such as python:3.15.2-slim ships far fewer packages that could have bugs.',
      position: [0, 0.25, 1.3],
    },
    {
      id: 'layer-scan',
      label: 'Layer scan',
      explanation:
        'A scanner such as Trivy or Docker Scout lists the packages in every layer and checks them against the public list of known vulnerabilities (CVEs).',
      position: [2.1, 0.9, 0],
    },
  ],
});
