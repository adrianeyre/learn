import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Secure Coding · Dependencies & Supply Chain — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café’s dependency tree, with one vulnerable package glowing three levels down, found by an audit and replaced with a fixed version',
  fallback: {
    image: '/scenes/secure-coding-dependencies-and-supply-chain.svg',
    alt: 'Two panels. First, "Before": a tree of boxes grows from a purple box labelled "café" on the left. Its four children are fastapi, uvicorn, httpx2 and pytest; below fastapi is starlette, and below starlette, three levels down, a tall pink box labelled "anyio 4.14.1" with a warning triangle and the note "3 known vulnerabilities". A dashed audit line labelled "pip-audit" runs down past every box. Second, "After": the same tree, every box wearing a pin labelled "==", and the anyio box is now an ordinary green box labelled "anyio 4.16.0" with a tick. Beside the tree, a parcel labelled "hash matches" is let in, while a parcel labelled "hash doesn’t match" and a box labelled "fastpi" are both marked with a cross outside the tree, labelled "refused" and "not installed".',
  },
  initial: {
    camera: { position: [0, 9, 9], target: [0, 0, 0] },
    description:
      'On the left is the café’s own code, a purple block. Nothing grows from it yet: the café hasn’t installed anything.',
  },
  steps: {
    'other-peoples-code': {
      camera: { position: [0, 10, 8], target: [0, 0, 0] },
      highlight: ['direct'],
      keyTerm: 'Dependency tree',
      description:
        'A tree grows from the café to the right. Four green blocks are its direct dependencies: FastAPI, uvicorn, httpx2 and pytest. Behind them, more blocks branch off level by level: the transitive dependencies nobody chose by name.',
    },
    'find-the-vulnerable-package': {
      camera: { position: [3, 7, 5], target: [2.5, 0, -2] },
      highlight: ['anyio', 'audit'],
      keyTerm: 'Known vulnerability',
      description:
        'A yellow audit bar sweeps across the whole tree, past every package. Three levels down, beneath FastAPI and Starlette, one block, AnyIO 4.14.1, turns pink, grows taller and glows: three published vulnerabilities.',
    },
    'read-the-advisory': {
      camera: { position: [2, 6, 4], target: [2.5, 0.8, -3] },
      highlight: ['advisory', 'anyio'],
      keyTerm: 'Advisory',
      description:
        'An orange card, the advisory, rises above the glowing AnyIO block. The café’s own block stays dim: none of the café’s code, and none of the packages that bring AnyIO in, call the broken parts the card names.',
    },
    'upgrade-and-check': {
      camera: { position: [2, 7, 6], target: [1.5, 0, -2] },
      highlight: ['anyio', 'robot'],
      keyTerm: 'Upgrade',
      description:
        'The pink AnyIO block shrinks back and turns green: version 4.16.0. A small yellow test robot appears beside the tree to check the café still works, and the audit bar passes over again finding nothing.',
    },
    'pinning-and-lock-files': {
      camera: { position: [0, 10, 7], target: [0, 0, 0] },
      highlight: ['pins'],
      keyTerm: 'Lock file',
      description:
        'A small grey pin drops onto the top of every block in the tree, direct and transitive alike. Each pin holds its package to one exact version, so the tree is the same on every computer.',
    },
    'hash-checking': {
      camera: { position: [-3, 6, 7], target: [-4, 0.5, 2] },
      highlight: ['good-wheel', 'bad-wheel'],
      keyTerm: 'Hash',
      description:
        'Two parcels arrive at the café from the front, both claiming to be AnyIO 4.16.0. The green one’s fingerprint matches and it rolls in. The pink one’s fingerprint doesn’t match, and it stops outside, refused.',
    },
    typosquatting: {
      camera: { position: [-1, 7, 8], target: [-1.5, 0, 0] },
      highlight: ['lookalike'],
      keyTerm: 'Typosquatting',
      description:
        'An orange block that looks almost exactly like FastAPI waits outside the tree, next to the real one. It’s a look-alike, one letter different. It never joins the tree, because the name was checked before anything was installed.',
    },
  },
  hotspots: [],
});
