import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Docker · Running Containers — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'One image starting containers that move between created, running and stopped',
  fallback: {
    image: '/scenes/docker-running-containers.svg',
    alt: 'The learn-cafe image on the left starts three containers. Three floor areas are labelled Created, Running and Stopped. Two containers, cafe and cafe-2, stand in Running with their ports; cafe-3 stands in Stopped.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.5, 0] },
    description:
      'The learn-cafe image, a stack of purple layers, sits on the left. Three empty floor areas are labelled Created (yellow), Running (teal) and Stopped (grey).',
  },
  steps: {
    'run-a-container': {
      camera: { position: [-0.5, 4.5, 7.5], target: [-0.5, 0.5, -0.7] },
      highlight: ['cafe', 'port'],
      keyTerm: 'Container',
      description:
        'A container called cafe appears in the Created area, then moves to the Running area. An orange block in front of it is its published port, 8000.',
    },
    'list-containers': {
      camera: { position: [1.2, 4.5, 6.5], target: [1.2, 0.5, -0.7] },
      highlight: ['running'],
      keyTerm: 'Container status',
      description:
        'The Running area is lit up. The cafe container stands in it with its port, just as docker ps lists it with a STATUS of Up.',
    },
    'look-inside': {
      camera: { position: [1.8, 2.6, 3.2], target: [1.2, 0.9, -1.4] },
      highlight: ['cafe', 'logs'],
      keyTerm: 'Logs',
      description:
        'Close-up of the running cafe container. A yellow sheet above it stands for its logs, the lines the app prints.',
    },
    'stop-and-start': {
      camera: { position: [2.5, 5, 8], target: [2.5, 0.5, -0.7] },
      highlight: ['cafe', 'stopped'],
      keyTerm: 'Stopped (Exited)',
      description:
        'The cafe container has moved to the Stopped area and turned grey. It has no port now, but it still exists, so docker start can move it back to Running.',
    },
    'many-containers': {
      camera: { position: [0, 6, 10], target: [0, 0.5, 0] },
      highlight: ['image', 'cafe', 'cafe-2', 'cafe-3'],
      keyTerm: 'One image, many containers',
      description:
        'Three containers, cafe, cafe-2 and cafe-3, stand in the Running area, each with its own port. All three came from the one learn-cafe image on the left.',
    },
    'clean-up-and-restart': {
      camera: { position: [0.5, 5.5, 9], target: [0.5, 0.5, 0] },
      highlight: ['cafe', 'restart'],
      keyTerm: 'Restart policy',
      description:
        'cafe-2 and cafe-3 have been removed and are gone. A new cafe container stands in the Running area with a yellow ring around it: its restart policy, which starts it again if it stops by itself.',
    },
  },
  hotspots: [
    {
      id: 'image',
      label: 'The learn-cafe image',
      explanation:
        'The image is the recipe. Every container here is made from it, and running containers never change it.',
      position: [-4.2, 1.4, 0.9],
    },
    {
      id: 'created',
      label: 'Created',
      explanation:
        'A container that has been made but not started yet. docker run creates a container, then starts it.',
      position: [-1.4, 0.2, 2.3],
    },
    {
      id: 'running',
      label: 'Running',
      explanation: 'The app inside is working. docker ps lists these containers with a STATUS of Up.',
      position: [1.2, 0.2, 2.3],
    },
    {
      id: 'stopped',
      label: 'Stopped',
      explanation:
        'The app has ended, but the container still exists. docker ps --all shows it as Exited; docker start runs it again and docker rm removes it.',
      position: [3.8, 0.2, 2.3],
    },
  ],
});
