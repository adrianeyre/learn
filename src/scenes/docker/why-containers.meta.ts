import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Docker · Why Containers? — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'An app travelling from a laptop to a server and the cloud',
  fallback: {
    image: '/scenes/docker-why-containers.svg',
    alt: 'Left: copied on its own, an app’s dependencies spill around a server in a mess. Right: the same app sealed in a container with its dependencies, and identical containers sitting on a laptop, a server and a cloud.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [0, 0.8, 0] },
    description:
      'A laptop on the left, a server on the right and a cloud floating above them. A small app sits on the laptop with its dependencies.',
  },
  steps: {
    'works-on-my-machine': {
      camera: { position: [0, 4.5, 8.5], target: [0, 0.9, 0] },
      highlight: ['app', 'loose'],
      keyTerm: 'Dependencies',
      description:
        'On the laptop, the app (purple) sits neatly with its dependencies (orange) stacked on top. A copy of the app has been put on the server without them, and the wrong dependencies lie spilled around it.',
    },
    'pack-it': {
      camera: { position: [-1.5, 3.5, 6.5], target: [-3, 1.2, 0] },
      highlight: ['container'],
      keyTerm: 'Container',
      description:
        'Close-up of the laptop. A see-through pink box, the container, now wraps the app and its dependencies together into one sealed bundle.',
    },
    'ship-it': {
      camera: { position: [0, 6, 10], target: [0, 1.6, 0] },
      highlight: ['container', 'server', 'cloud'],
      keyTerm: 'Portability',
      description:
        'Three identical containers: one on the laptop, one on the server and one on the cloud. The spilled dependencies are gone, because each container brings its own.',
    },
    'share-the-computer': {
      camera: { position: [4.5, 3.6, 5.5], target: [3, 1.6, 0] },
      highlight: ['kernel'],
      keyTerm: 'Kernel',
      description:
        'Close-up of the server. Three containers sit side by side on one shared yellow layer, the operating system’s kernel. Each container holds only its app and dependencies, not a whole operating system.',
    },
  },
  hotspots: [
    {
      id: 'laptop',
      label: 'Your laptop',
      explanation: 'Where you write and test the app. It has its own operating system and installed tools.',
      position: [-3, 0.6, 0.9],
    },
    {
      id: 'server',
      label: 'The server',
      explanation: 'Where the app runs for real. Its setup is often different from your laptop.',
      position: [3, 1.9, 0.9],
    },
    {
      id: 'cloud',
      label: 'The cloud',
      explanation:
        'Computers you rent from a provider such as AWS, Google Cloud or Azure. With a container, your app runs there just as it does on your laptop.',
      position: [0, 3.9, -2],
    },
  ],
});
