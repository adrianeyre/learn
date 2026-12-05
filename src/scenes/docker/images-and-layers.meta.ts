import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Docker · Images & Layers — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'An image built from stacked layers, with a writable layer for a running container',
  fallback: {
    image: '/scenes/docker-images-and-layers.svg',
    alt: 'A stack of four see-through layers forms an image: a Debian base, Python, the libraries and the app code. These layers are read-only. A thin writable layer sits on top while a container runs.',
  },
  initial: {
    camera: { position: [0, 4, 8], target: [0, 1, 0] },
    description:
      'A stack of four see-through slabs: grey at the bottom, then teal, orange and purple. Together they make one image.',
  },
  steps: {
    'image-vs-container': {
      camera: { position: [0.5, 4.5, 9], target: [0.5, 1, 0] },
      highlight: ['image', 'containers'],
      keyTerm: 'Image',
      description:
        'On the left, the image: a stack of four slabs. On the right, two pink see-through boxes, the containers, each holding a small copy of the same stack.',
    },
    layers: {
      camera: { position: [3, 4.5, 7.5], target: [0, 1.6, 0] },
      highlight: ['os', 'python', 'deps', 'app'],
      keyTerm: 'Layer',
      description:
        'The image is pulled apart so each layer shows. From the bottom: grey for the operating system, teal for Python, orange for the libraries and purple for the app code.',
    },
    'pull-and-tags': {
      camera: { position: [2, 3, 6.5], target: [0.6, 0.6, 0] },
      highlight: ['os', 'python', 'tag'],
      keyTerm: 'Tag',
      description:
        'Only the bottom two layers, grey and teal, are left: the pulled Python image. A yellow label beside them is its tag, 3.15.2-slim.',
    },
    'build-the-cafe': {
      camera: { position: [2, 3.5, 7], target: [0, 1, 0] },
      highlight: ['deps', 'app'],
      keyTerm: 'Build',
      description:
        'The build drops two new layers onto the Python layers: orange for the café libraries, then purple for the café code. The four layers make the learn-cafe image.',
    },
    'shared-and-cached': {
      camera: { position: [0, 5, 9.5], target: [0, 1, 0] },
      highlight: ['os', 'python'],
      keyTerm: 'Shared layers',
      description:
        'The grey and teal Python layers widen into one shared base. Two images sit on it side by side: the café image (orange and purple) on the left and a second image (yellow) on the right, both using the same base.',
    },
    'writable-layer': {
      camera: { position: [2, 3.5, 5.5], target: [0, 1.5, 0] },
      highlight: ['writable'],
      keyTerm: 'Writable layer',
      description:
        'The four read-only layers of the café image, with a thin pink writable layer on top. A small yellow cube, the saved orders file, sits in the writable layer.',
    },
  },
  hotspots: [
    {
      id: 'base-layers',
      label: 'Base layers',
      explanation:
        'The operating system and Python layers from python:3.15.2-slim. Every image built on that base shares these same read-only layers.',
      position: [0, 0.45, 1.1],
    },
    {
      id: 'app-layers',
      label: 'App layers',
      explanation:
        "The café's libraries and code, added by its Dockerfile. They are rebuilt only when their files change; otherwise Docker reuses them from the cache.",
      position: [0, 1.35, 1.1],
    },
    {
      id: 'writable-layer',
      label: 'Writable layer',
      explanation:
        'A thin layer Docker adds when a container starts. Everything the container changes goes here, and it is deleted along with the container.',
      position: [0, 1.85, 1.1],
    },
  ],
});
