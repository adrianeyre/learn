import { defineSceneMeta } from '../../lib/scene/types';

/**
 * The Command Line · Pipes & Redirection — Scene data (no Three.js): per-Step camera and descriptions, Hotspots
 * and the static fallback picture. Commands are purple boxes; stdin is teal, stdout yellow and stderr pink.
 */
export default defineSceneMeta({
  title:
    'Commands as boxes, with input flowing in and output and errors flowing out to the screen, files and other commands',
  fallback: {
    image: '/scenes/command-line-pipes-redirection.svg',
    alt: 'Three panels. First, "Three streams": a purple command box has a teal stdin pipe coming in from the keyboard on the left, and two pipes going out to the screen on the right, a yellow stdout pipe and a pink stderr pipe. Second, "Redirection": the yellow stdout pipe now ends in an orange file marked > file, while the pink stderr pipe ends in a second file marked 2> errors.txt. Third, "A pipe": three purple boxes, cat, grep and wc, are joined in a row by yellow pipes, so each one\'s output flows into the next, and the last one sends a single number, 38, to the screen.',
  },
  initial: {
    camera: { position: [1, 6, 10], target: [1, 0.4, 0.4] },
    description:
      'A purple box, a command, sits on the left. A dark screen stands on the right. Coloured pipes will carry text between them.',
  },
  steps: {
    'three-streams': {
      camera: { position: [1, 6, 10], target: [1, 0.4, 0.4] },
      highlight: ['stdin', 'stdout', 'stderr'],
      keyTerm: 'Streams',
      description:
        'A teal pipe, stdin, runs into the command from a keyboard on the left. Two pipes run out of it to the screen on the right: a yellow one, stdout, and a pink one, stderr.',
    },
    'save-with-redirect': {
      camera: { position: [0, 6, 9], target: [0.5, 0.4, 0.4] },
      highlight: ['file', 'stdout'],
      keyTerm: 'Redirect >',
      description:
        'The yellow stdout pipe now stops at an orange file instead of the screen. The pink stderr pipe still reaches the screen.',
    },
    append: {
      camera: { position: [0, 6, 9], target: [0.5, 0.6, 0.4] },
      highlight: ['file'],
      keyTerm: 'Append >>',
      description:
        'The orange file grows taller as more output is added to its end, without losing what was already in it.',
    },
    'errors-elsewhere': {
      camera: { position: [0, 6.5, 9], target: [0.5, 0.4, 0.6] },
      highlight: ['stderr', 'error-file'],
      keyTerm: 'Redirect 2>',
      description:
        'The pink stderr pipe now stops at a small orange file of its own, errors.txt, while the yellow stdout pipe goes back to the screen.',
    },
    'both-together': {
      camera: { position: [0, 6, 9], target: [0.5, 0.4, 0.4] },
      highlight: ['stdout', 'stderr', 'file'],
      keyTerm: '2>&1',
      description: 'The yellow and pink pipes both run into the same orange file. Nothing reaches the screen.',
    },
    'input-from-file': {
      camera: { position: [-1.5, 6, 9], target: [-1.5, 0.4, 0.4] },
      highlight: ['input-file', 'stdin'],
      keyTerm: 'Input <',
      description:
        'The keyboard on the left is replaced by an orange file. Its text flows into the command along the teal stdin pipe.',
    },
    pipes: {
      camera: { position: [1, 6, 10], target: [1, 0.4, 0.4] },
      highlight: ['pipe'],
      keyTerm: 'Pipe |',
      description:
        'A second purple command appears in the middle. A yellow pipe joins the first command’s stdout to the second command’s stdin. The second sends one answer to the screen, while the first command’s pink stderr pipe still goes straight to the screen.',
    },
    'chain-answers': {
      camera: { position: [1, 7, 11], target: [1, 0.4, 0.4] },
      highlight: ['pipe', 'commands'],
      keyTerm: 'Pipeline',
      description:
        'Three purple commands stand in a row, joined by yellow pipes: cat, then grep, then wc. Text flows from one to the next, and only a single small answer reaches the screen.',
    },
  },
  hotspots: [
    {
      id: 'command',
      label: 'Command',
      explanation: 'A running command, such as cat or grep. It reads from stdin and writes to stdout and stderr.',
      position: [-2.4, 1.2, 0.5],
    },
    {
      id: 'screen',
      label: 'Screen',
      explanation:
        'Where stdout and stderr go unless you redirect them. Because both arrive here, output and errors look the same.',
      position: [4.7, 1.9, 0.5],
    },
    {
      id: 'stderr-pipe',
      label: 'stderr',
      explanation:
        'Stream 2, for error messages. > does not catch it, and it skips pipes, so you still see errors. Use 2> to redirect it.',
      position: [1, 0.6, 1.2],
    },
  ],
});
