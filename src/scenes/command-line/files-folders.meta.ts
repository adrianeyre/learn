import { defineSceneMeta } from '../../lib/scene/types';

/**
 * The Command Line · Files & Folders — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and
 * the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café’s menus folder and order archive as see-through boxes of file blocks being made, copied, moved and deleted',
  fallback: {
    image: '/scenes/command-line-files-folders.svg',
    alt: 'Four see-through boxes. The menus box holds four small file blocks. Next to it, a copy of the whole box is labelled menus-backup (cp -r). An arrow carries the specials file into a box labelled old and renames it specials-january.txt (mv). On the right, the archive box holds seven order files; the three from 2025 are marked by the pattern 2025-*.csv and crossed out (rm), with a note: no undo, preview with echo first.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 0.8, 0] },
    description:
      'A see-through orange box, the menus folder, holds a row of small file blocks. To the right, a see-through slate box, the order archive, holds seven more.',
  },
  steps: {
    'make-folders-and-files': {
      camera: { position: [-1, 4.5, 9], target: [-0.5, 0.8, 0] },
      highlight: ['new'],
      keyTerm: 'mkdir and touch',
      description:
        'A new empty see-through box, the old folder, appears beside menus. Behind it, a small box for the spring menu appears with one flat, empty file inside: cakes.txt, made by touch.',
    },
    'copy-with-cp': {
      camera: { position: [-2, 5, 9.5], target: [-1.5, 0.8, -1] },
      highlight: ['backup'],
      keyTerm: 'cp -r',
      description:
        'A complete copy of the menus box, files and all, appears behind the original: menus-backup. The original stays exactly where it was.',
    },
    'move-and-rename': {
      camera: { position: [-1, 4.5, 8.5], target: [-0.8, 0.8, 0] },
      highlight: ['specials'],
      keyTerm: 'mv',
      description:
        'The pink specials file lifts out of the menus box and drops into the old box. Nothing is left behind in menus: mv moves the file, it doesn’t copy it.',
    },
    'names-with-spaces': {
      camera: { position: [-3, 3.5, 7], target: [-2.2, 0.6, 0] },
      highlight: ['notes'],
      keyTerm: 'Quoting',
      description:
        'The yellow notes file splits into three pieces with gaps between them: without quotes, the shell sees notes from priya.txt as three separate words.',
    },
    'delete-with-rm': {
      camera: { position: [3, 4.5, 8.5], target: [2.6, 0.6, 0] },
      highlight: ['archive'],
      keyTerm: 'rm and rmdir',
      description:
        'Attention moves to the archive box on the right, with its seven order files. rm deletes files from it; rmdir would only remove the box once it’s empty.',
    },
    wildcards: {
      camera: { position: [3, 4, 7.5], target: [2.6, 0.8, 0] },
      highlight: ['matched'],
      keyTerm: '* and ?',
      description:
        'Three of the archive files, the ones from 2025, rise up and glow: the files the pattern 2025-*.csv matches. The other four stay where they are.',
    },
    'no-undo': {
      camera: { position: [3, 4.5, 8.5], target: [2.6, 0.6, 0] },
      highlight: ['archive'],
      keyTerm: 'No undo',
      description:
        'The three glowing files sink through the floor and are gone. There’s no bin to fish them out of: rm deletes for good, which is why you preview first.',
    },
  },
  hotspots: [
    {
      id: 'menus',
      label: 'menus folder',
      explanation: 'The café’s menus. cp copies files out of it, mv moves them, and cp -r copies the whole folder.',
      position: [-2.4, 1.3, 0],
    },
    {
      id: 'archive',
      label: 'orders/archive',
      explanation: 'Last week’s order files. orders/archive/2025-*.csv matches the three from 2025.',
      position: [2.6, 1.3, 0],
    },
  ],
});
