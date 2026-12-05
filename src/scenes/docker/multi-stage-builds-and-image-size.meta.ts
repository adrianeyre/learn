import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Docker · Multi-stage Builds & Image Size — Scene data (no Three.js): per-Step
 * camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A big build stage and a small final image, with their sizes compared',
  fallback: {
    image: '/scenes/docker-multi-stage-builds-and-image-size.svg',
    alt: 'Two image stacks drawn roughly to scale. On the left, the build stage: a tall stack on the full Python image, with an operating system, build tools and the installed libraries, 1.67 GB. On the right, the final image: a short stack on the slim Python image, with the libraries and the app code, 237 MB. An arrow labelled COPY --from carries only the libraries from the build stage into the final image.',
  },
  initial: {
    camera: { position: [0, 4.5, 10], target: [0, 1.4, 0] },
    description:
      'A short stack of layers on a round floor: the café image. Its height shows its size: a slim base, the libraries and the app code.',
  },
  steps: {
    'measure-images': {
      camera: { position: [2.2, 2.6, 6], target: [2.2, 0.6, 0] },
      highlight: ['final', 'small-bar'],
      keyTerm: 'Image size',
      description:
        'Close-up of the café image: a teal slim base, a thin orange layer of libraries and a thin purple layer of code. A short yellow bar in front shows its size, 237 MB.',
    },
    'compare-base-images': {
      camera: { position: [0, 4.5, 10], target: [0, 1.4, 0] },
      highlight: ['full-base', 'slim-base', 'alpine-base'],
      keyTerm: 'Base image',
      description:
        'Three base images stand side by side, drawn to scale. On the left, the full Python image is a tall tower: a grey operating system with a thick pink layer of build tools, 1.65 GB. In the middle, the teal slim image is short, 210 MB. On the right, the yellow Alpine image is a thin slab, 85 MB.',
    },
    'a-big-image': {
      camera: { position: [-1.2, 4.2, 8.5], target: [-2.2, 1.8, 0] },
      highlight: ['big', 'big-bar'],
      keyTerm: 'Single-stage build',
      description:
        'A tall stack on the left: the full Python image with the libraries and the app code on top. A tall yellow bar in front shows its size, 1.66 GB. Almost all of it is the base image, not the café.',
    },
    'two-stages': {
      camera: { position: [0, 4.2, 9.5], target: [0, 1.6, 0] },
      highlight: ['libs', 'copy-from'],
      keyTerm: 'Multi-stage build',
      description:
        'The tall stack on the left is now the build stage: the full image and the libraries, with no code. On the right, a short final stage starts from the slim base. An orange line, COPY --from, carries only the libraries across into it, and the app code goes on top.',
    },
    'build-and-compare': {
      camera: { position: [0, 3.8, 10], target: [0, 1.5, 1] },
      highlight: ['big-bar', 'small-bar'],
      keyTerm: 'COPY --from',
      description:
        'Yellow size bars stand in front of both stacks. The build stage bar is tall, 1.67 GB. The final image bar is short, 237 MB: about a seventh of the size, and it runs the same café.',
    },
    'what-the-sample-app-does': {
      camera: { position: [1, 3.5, 8.5], target: [1, 1, 0] },
      highlight: ['final', 'small-bar'],
      keyTerm: 'Final stage',
      description:
        'The build stage has faded to a see-through outline: it was only used while building and is not part of the image you run. The small final image and its short size bar are all that is left.',
    },
  },
  hotspots: [
    {
      id: 'build-stage',
      label: 'The build stage',
      explanation:
        'Starts from the full Python image, which has compilers and other build tools. pip installs the libraries here. Nothing in this stage ends up in the final image unless you copy it.',
      position: [-2.2, 3.4, 0.9],
    },
    {
      id: 'copy-from',
      label: 'COPY --from=build',
      explanation:
        'Copies files out of an earlier stage instead of from your computer. Here it carries only the installed libraries, /venv, into the final stage.',
      position: [0.7, 2, 0.2],
    },
    {
      id: 'final-image',
      label: 'The final image',
      explanation:
        'Starts again from the slim Python image. It holds only what the café needs to run: Python, the libraries and the code. This is the image you tag, push and run.',
      position: [2.2, 0.9, 0.9],
    },
  ],
});
