import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Docker · Volumes & Bind Mounts — Scene data (no Three.js): per-Step camera
 * and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A container saving its orders to a volume and, through a bind mount, to a folder on your computer',
  fallback: {
    image: '/scenes/docker-volumes-and-bind-mounts.svg',
    alt: 'A café container in the middle. A pipe on the right joins it to a volume, a drum that keeps the orders file safe. A pipe on the left, the bind mount, joins it to a data folder on your computer, where you can open orders.json yourself.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [0, 0.8, 0] },
    description:
      'A café container (pink, see-through) stands in the middle with the app (purple) inside. Your computer is on the left.',
  },
  steps: {
    'data-disappears': {
      camera: { position: [0, 3.8, 6.5], target: [0, 1, -1.2] },
      highlight: ['writable-layer', 'order'],
      keyTerm: 'Writable layer',
      description:
        'The old container has been removed and fades away at the back, taking its writable layer (yellow) and the order (orange) with it. A new, empty container stands in its place.',
    },
    'named-volume': {
      camera: { position: [1.4, 4, 7], target: [1.4, 0.9, 0] },
      highlight: ['volume', 'order'],
      keyTerm: 'Volume',
      description:
        'A pipe now joins the container to a volume (a green drum) on the right. The order (orange) is stored in the volume, not in the container.',
    },
    'manage-volumes': {
      camera: { position: [2.8, 3.2, 5.5], target: [2.8, 0.8, 0] },
      highlight: ['volume'],
      keyTerm: 'docker volume',
      description:
        'The container has gone, but the volume (green drum) is still there with the order on top. A volume stays until you remove it by name.',
    },
    'bind-mount': {
      camera: { position: [-1.8, 4, 7], target: [-1.8, 0.9, 0] },
      highlight: ['bind-mount', 'host-folder'],
      keyTerm: 'Bind mount',
      description:
        'A grey pipe, the bind mount, joins the container to a data folder (yellow) on your computer on the left. The order now sits in that folder, where you can open it yourself.',
    },
    'read-only': {
      camera: { position: [-1.8, 2.8, 4.8], target: [-1.8, 0.8, 0] },
      highlight: ['read-only'],
      keyTerm: 'Read-only',
      description:
        'A purple lock now sits on the bind mount pipe. Files can flow out of the folder into the container, but the container cannot write back.',
    },
    'which-to-use': {
      camera: { position: [0, 6, 10], target: [0, 0.8, -0.3] },
      highlight: ['volume', 'bind-mount', 'tmpfs'],
      keyTerm: 'Choosing storage',
      description:
        'All three kinds of storage around one container: a volume (green drum) on the right, a bind mount pipe to your computer on the left, and a tmpfs mount (see-through purple, in memory) behind it.',
    },
  },
  hotspots: [
    {
      id: 'container',
      label: 'The café container',
      explanation:
        'Runs the Learn Café. Anything it writes outside a mount goes into its writable layer, which is deleted with the container.',
      position: [0, 1.9, 0.8],
    },
    {
      id: 'volume',
      label: 'The cafe-data volume',
      explanation:
        'Storage that Docker looks after, outside any container. It keeps orders.json safe when the container is replaced.',
      position: [2.8, 1.3, 0.8],
    },
    {
      id: 'bind-mount',
      label: 'The bind mount',
      explanation:
        'A pipe between a folder on your computer and /data inside the container. Both sides see the same files.',
      position: [-1.8, 1.2, 0.5],
    },
    {
      id: 'host-folder',
      label: 'The data folder on your computer',
      explanation:
        'A normal folder you can open. With a bind mount, orders.json appears here as soon as an order is placed.',
      position: [-3.5, 1.1, 0.9],
    },
  ],
});
