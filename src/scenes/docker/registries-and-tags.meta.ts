import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Docker · Registries & Tags — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Images pushed from your computer to a registry and pulled back, with tag labels',
  fallback: {
    image: '/scenes/docker-registries-and-tags.svg',
    alt: 'On the left, your computer holds two images: learn-cafe 1.0 and 1.1. On the right, a registry at localhost:5001 holds copies of both. Arrows show images pushed to the registry and pulled back. In the registry, the 1.0 image carries two tags, 1.0 and latest, and the 1.1 image carries the tag 1.1. Each image also has a digest, a fixed sha256 fingerprint. Below, an image name is split into its parts: registry host, namespace, repository and tag.',
  },
  initial: {
    camera: { position: [0, 7, 12.5], target: [0, 0.5, 0] },
    description:
      'Two platforms side by side. On the left, the grey one is your computer, holding an orange box: the learn-cafe image with a yellow tag on top. On the right, the purple one is a registry.',
  },
  steps: {
    'where-images-live': {
      camera: { position: [0, 7, 12.5], target: [0, 0.5, 0] },
      highlight: ['registry'],
      keyTerm: 'Registry',
      description:
        'On the left, your computer holds the orange learn-cafe image. On the right, a purple platform is a registry, like Docker Hub, already holding images made by other people as teal and pink boxes.',
    },
    'read-an-image-name': {
      camera: { position: [-2.5, 4, 6.5], target: [-2.5, 1.6, 0] },
      highlight: ['name-parts'],
      keyTerm: 'Image name',
      description:
        'Close-up of a strip of four blocks floating above your computer: an image name split into its parts. Purple is the registry host, teal the namespace, orange the repository and yellow the tag.',
    },
    'run-a-registry': {
      camera: { position: [3, 4.5, 7.5], target: [3, 0.5, 0] },
      highlight: ['registry', 'port'],
      keyTerm: 'Private registry',
      description:
        'The registry platform is now your own private registry, running in a container on your computer. It is empty. A yellow plug on its front edge is host port 5001, the way in.',
    },
    'tag-and-push': {
      camera: { position: [0, 6.5, 12], target: [0, 0.8, 0] },
      highlight: ['new-tag', 'path', 'pushed'],
      keyTerm: 'Push',
      description:
        'The orange image on your computer now wears a second, teal tag that names the registry. A copy of it has travelled along the path to the registry, where it carries two tags: a yellow 1.0 and a pink latest.',
    },
    'pull-it-back': {
      camera: { position: [-1, 6, 11], target: [-0.5, 0.8, 0] },
      highlight: ['path', 'new-tag'],
      keyTerm: 'Pull',
      description:
        'The teal tag on your computer was removed, then came back along the path from the registry: the image was pulled back. The registry still holds its copy.',
    },
    'versions-and-digests': {
      camera: { position: [1, 6.5, 11.5], target: [0.8, 1, 0] },
      highlight: ['v11', 'latest', 'digest'],
      keyTerm: 'Digest',
      description:
        'A second, purple image, version 1.1, sits on both platforms. In the registry, the pink latest tag still sits on the orange 1.0 image, not on the newer one. A small teal block on the front of each registry image is its digest: a fixed fingerprint.',
    },
    'tidy-up': {
      camera: { position: [-1, 6, 9.5], target: [-1, 0.5, 0] },
      highlight: ['cafe'],
      keyTerm: 'Clean up',
      description:
        'The registry is gone, and so are the extra tags and version 1.1. Only your computer is left, holding the orange learn-cafe image with its yellow 1.0 tag.',
    },
  },
  hotspots: [
    {
      id: 'registry',
      label: 'Registry',
      explanation:
        'A store of images. You push images to it and pull them from it. Docker Hub is the best-known one; here it is a private registry running on localhost:5001.',
      position: [3, 0.5, 1.6],
    },
    {
      id: 'tag',
      label: 'Tag',
      explanation:
        'A movable label on an image, such as 1.0 or latest. One image can have many tags, and a tag can be moved to another image at any time.',
      position: [-3.5, 1.7, 0.6],
    },
    {
      id: 'digest',
      label: 'Digest',
      explanation:
        'The sha256 fingerprint of the exact contents of an image. Unlike a tag it never moves, so pulling by digest always gets exactly the same image.',
      position: [2.2, 0.9, 0.7],
    },
  ],
});
