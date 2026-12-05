import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes Fundamentals · Containers in 5 Minutes — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'From a Dockerfile to an image to a running container, then on to many machines',
  fallback: {
    image: '/scenes/kubernetes-fundamentals-containers-in-5-minutes.svg',
    alt: 'Three stations on your computer, joined by arrows. A Dockerfile becomes an image (a stack of layers) with docker build. The image becomes a running container with docker run. Host port 8000 leads into the container. Behind them, more computers wait: a job for Kubernetes, which the Docker Course leads into.',
  },
  initial: {
    camera: { position: [0, 6.5, 10], target: [0, 0.5, 0] },
    description: 'A wide grey platform, your computer, with three empty spots in a row from left to right.',
  },
  steps: {
    'why-containers': {
      camera: { position: [3, 4, 6.5], target: [3.6, 0.8, 0] },
      highlight: ['container'],
      keyTerm: 'Container',
      description:
        'On the right of your computer sits a see-through pink box: a container. Inside it you can see a small stack of coloured layers, the app packed with everything it needs.',
    },
    'build-the-image': {
      camera: { position: [-2, 4.5, 7.5], target: [-1.8, 0.6, 0] },
      highlight: ['dockerfile', 'image', 'build-arrow'],
      keyTerm: 'Image',
      description:
        'On the left lies a flat yellow sheet, the Dockerfile. An arrow, docker build, leads from it to the middle, where an image now stands: a stack of three coloured layers. The container on the right is gone for now.',
    },
    'run-a-container': {
      camera: { position: [2, 4.5, 7.5], target: [2, 0.6, 0.5] },
      highlight: ['container', 'run-arrow', 'port'],
      keyTerm: 'Published port',
      description:
        'A second arrow, docker run, leads from the image to the right, where the see-through pink container is back with a copy of the layers inside. A yellow plug on the front edge, host port 8000, is joined to the container by a line.',
    },
    'remove-the-container': {
      camera: { position: [1, 5, 8.5], target: [1, 0.5, 0] },
      highlight: ['image'],
      keyTerm: 'Disposable',
      description:
        'The container and its port plug have gone from the right. The Dockerfile and the image are still there, ready to start a fresh container whenever you like.',
    },
    'one-computer': {
      camera: { position: [0, 8, 12], target: [0, 0.5, -2.5] },
      highlight: ['machines'],
      keyTerm: 'Cluster',
      description:
        'The camera pulls back. Behind your computer stand three more grey computers in a row, each with pink containers on it. Running them all by hand would be hard: that is the job of Kubernetes.',
    },
    'get-ready': {
      camera: { position: [0, 5.5, 9], target: [0, 0.6, 0] },
      highlight: ['kind', 'kubectl'],
      keyTerm: 'kind and kubectl',
      description:
        'Two tools appear at the front of your computer: a teal block for kind, which builds a practice cluster, and a violet block for kubectl, the command that talks to it.',
    },
  },
  hotspots: [
    {
      id: 'dockerfile',
      label: 'Dockerfile',
      explanation:
        'A text file of instructions, such as "start from Python" and "copy in the app". docker build follows them to make an image.',
      position: [-3.8, 0.5, 0],
    },
    {
      id: 'image',
      label: 'Image learn-cafe:1.0',
      explanation:
        'A read-only template of the café and everything it needs, stored as a stack of layers. The tag 1.0 says which version it is.',
      position: [0, 1.8, 0],
    },
    {
      id: 'container',
      label: 'Container',
      explanation:
        'A running copy of the image, sealed off from your computer. Publishing port 8000 lets you visit it at http://localhost:8000/. Remove it and start a new one at any time.',
      position: [3.8, 1.9, 0],
    },
  ],
});
