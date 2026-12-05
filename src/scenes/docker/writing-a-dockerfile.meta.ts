import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Docker · Writing a Dockerfile — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A Dockerfile building an image one layer at a time',
  fallback: {
    image: '/scenes/docker-writing-a-dockerfile.svg',
    alt: 'A Dockerfile on the left, and on the right the image it builds: a stack of layers. From the bottom: the Python base image, WORKDIR /app, requirements.txt, the installed libraries, the cafe user and the app code. Settings (ENV, EXPOSE, USER and CMD) sit on top as a label, not a layer.',
  },
  initial: {
    camera: { position: [0, 4.5, 9], target: [0, 1.4, 0] },
    description:
      'A blank Dockerfile, like a sheet of paper, stands on the left. The space on the right, where the image will be built, is empty.',
  },
  steps: {
    'what-is-a-dockerfile': {
      camera: { position: [-0.5, 3.5, 7.5], target: [-0.5, 1, 0] },
      highlight: ['dockerfile', 'base', 'workdir'],
      keyTerm: 'Dockerfile',
      description:
        'The Dockerfile has its first two lines. On the right, a wide grey slab, the Python base image from FROM, sits on the floor, with a thin teal layer for WORKDIR /app on top.',
    },
    'install-dependencies': {
      camera: { position: [0.5, 3.8, 7.5], target: [0.5, 1.2, 0] },
      highlight: ['requirements', 'dependencies'],
      keyTerm: 'Instruction',
      description:
        'Two more lines are added to the Dockerfile, and two more layers drop onto the stack: a thin yellow layer holding requirements.txt, and a thick orange layer holding the libraries that pip installed.',
    },
    'copy-the-code': {
      camera: { position: [0.5, 4, 7.5], target: [0.5, 1.5, 0] },
      highlight: ['user', 'code'],
      keyTerm: 'Non-root user',
      description:
        'Two more layers drop on: a thin pink layer that adds the cafe user and the /data folder, then a purple layer with the app code at the very top of the stack.',
    },
    'settings-and-start': {
      camera: { position: [1.5, 4, 7.5], target: [1, 1.8, 0] },
      highlight: ['settings'],
      keyTerm: 'CMD',
      description:
        'A flat label floats beside the top of the stack. It holds the settings from ENV, EXPOSE, USER and CMD. They describe how to run the image but add no files, so the stack does not grow.',
    },
    'build-the-image': {
      camera: { position: [-1, 4.5, 8.5], target: [-1, 1, 0.8] },
      highlight: ['context', 'dockerfile'],
      keyTerm: 'Build context',
      description:
        'A folder box, the build context, appears in front of the Dockerfile. Docker reads the Dockerfile, takes files from the folder, and builds the full stack of layers on the right.',
    },
    'rebuild-with-the-cache': {
      camera: { position: [1.5, 4, 8], target: [1.2, 1.4, 0] },
      highlight: ['base', 'workdir', 'requirements', 'dependencies', 'user'],
      keyTerm: 'Build cache',
      description:
        'The five lower layers glow: Docker reused them from the cache. Only the top code layer is new. The old code layer, now faded, floats off to the side.',
    },
  },
  hotspots: [
    {
      id: 'dockerfile',
      label: 'The Dockerfile',
      explanation:
        'A text file of instructions. Docker follows them from top to bottom to build an image, and most lines add one layer.',
      position: [-2.6, 3.4, 0.2],
    },
    {
      id: 'base-layer',
      label: 'The base image',
      explanation:
        'FROM picks the image you start from, here Python 3.15 on a slim Linux. Every later layer sits on it.',
      position: [1, 0.35, 1.1],
    },
    {
      id: 'dependency-layer',
      label: 'The libraries layer',
      explanation:
        'RUN pip install adds the libraries listed in requirements.txt. It is slow, so it comes before the code: Docker can reuse it until requirements.txt changes.',
      position: [1, 1.2, 1.1],
    },
    {
      id: 'settings-label',
      label: 'Settings, not files',
      explanation:
        'ENV, EXPOSE, USER and CMD are saved with the image as settings. They add no files, so they make no new layer of data.',
      position: [2.9, 2.6, 0.2],
    },
  ],
});
