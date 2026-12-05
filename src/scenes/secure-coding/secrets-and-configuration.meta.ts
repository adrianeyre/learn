import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Secure Coding · Secrets & Configuration — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café’s signing key moving out of its code and Git history into the environment, where the café reads it when it starts',
  fallback: {
    image: '/scenes/secure-coding-secrets-and-configuration.svg',
    alt: 'Two panels. First, "Key in the code": a yellow key sits inside the file tokens.py, and a copy of it sits in the first commit, 959e4cc, at the start of a row of commits labelled "Git history". An attacker on the left holds a third copy and a forged token for Priya. Second, "Key in the environment": tokens.py is empty and a new yellow key sits in a box labelled "CAFE_SECRET_KEY", plugged into the café. The old key copies in the history and in the attacker’s hand are grey and crossed out, labelled "rotated: 401". An orange "secret scan" gate stands in front of the history, stopping a key from being committed again.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.5, 0] },
    description:
      'In the middle is a flat purple slab, the file tokens.py. On the left, a row of grey blocks is the Git history, one block for each commit. On the right is the café’s API, and beside it an empty teal box: the environment.',
  },
  steps: {
    'what-is-a-secret': {
      camera: { position: [0, 4, 7], target: [0, 0.5, 0] },
      highlight: ['key'],
      keyTerm: 'Secret',
      description:
        'A yellow key sits inside tokens.py: the key that signs every login token. Whoever holds it can make a token the café will trust.',
    },
    'find-the-key': {
      camera: { position: [-2, 6, 9], target: [-2, 0.5, 0] },
      highlight: ['history-key', 'attacker', 'attacker-key'],
      keyTerm: 'Hard-coded',
      description:
        'A copy of the key glows in the first commit of the history, where it has been all along. A pink figure, the attacker, picks up a copy too, and uses it to make a token for Priya.',
    },
    'move-it-to-the-environment': {
      camera: { position: [1, 6, 9], target: [1.5, 0.5, 0] },
      highlight: ['key', 'environment', 'new-commit'],
      keyTerm: 'Environment variable',
      description:
        'The key lifts out of tokens.py and drops into the teal environment box beside the café, which reads it when it starts. A new commit joins the history. But the copy in the first commit is still there.',
    },
    'rotate-the-key': {
      camera: { position: [0, 6, 10], target: [0, 0.5, 0] },
      highlight: ['key', 'history-key', 'attacker-key'],
      keyTerm: 'Rotate',
      description:
        'A brand-new key replaces the old one in the environment box. The old copies, in the history and in the attacker’s hand, turn grey: anything signed with them is now refused.',
    },
    'scan-before-you-commit': {
      camera: { position: [-1, 5, 8], target: [-1, 0.6, 0] },
      highlight: ['scanner', 'stray-key'],
      keyTerm: 'Secret scanning',
      description:
        'An orange gate rises between tokens.py and the history: the pre-commit hook. A stray key heading for the history is stopped at the gate, before it can become part of a commit.',
    },
    'configuration-done-well': {
      camera: { position: [3, 6, 9], target: [3, 0.5, 0] },
      highlight: ['lid', 'vault'],
      keyTerm: 'Secret manager',
      description:
        'A lid closes over the environment box, and a larger purple vault, a secret manager, appears behind it. The key lives outside the code, is read only by the café, and never goes into Git.',
    },
  },
  hotspots: [],
});
