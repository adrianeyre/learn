import { defineSceneMeta } from '../../lib/scene/types';

/**
 * The Command Line · What Is the Shell? — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and
 * the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A terminal window with the shell inside it, reading a command split into its parts',
  fallback: {
    image: '/scenes/command-line-what-is-the-shell.svg',
    alt: 'A grey terminal window stands like a screen. In front of it sits a purple block, the shell, which reads what you type. Along the bottom of the window runs the prompt in four yellow pieces: user, computer, folder and a dollar sign. Below, a command is split into three blocks: a purple command, a yellow option and a teal argument. To the right, a pink manual stands like a book, and to the left an orange stack of folders is the café practice folder.',
  },
  initial: {
    camera: { position: [0, 3.5, 9], target: [0, 1.4, 0] },
    description: 'A grey terminal window stands upright like a screen, with a purple block, the shell, in front of it.',
  },
  steps: {
    'terminal-and-shell': {
      camera: { position: [0, 3.5, 9], target: [0, 1.4, 0] },
      highlight: ['terminal', 'shell'],
      keyTerm: 'Terminal and shell',
      description:
        'The grey screen is the terminal: the window that shows text. The purple block in front of it is the shell: the program that reads each command and runs it. They glow one after the other, two parts working together.',
    },
    'bash-or-zsh': {
      camera: { position: [2, 3.5, 8.5], target: [0, 1.2, 0] },
      highlight: ['bash'],
      keyTerm: 'bash or zsh',
      description:
        'The shell block turns teal and glows: it’s bash, the shell the Labs use. A smaller orange block rises beside it: zsh, the shell a Mac uses. Either one can sit in front of the same terminal.',
    },
    'windows-wsl': {
      camera: { position: [-2, 4, 9], target: [0, 1.2, 0] },
      highlight: ['wsl'],
      keyTerm: 'WSL',
      description:
        'A see-through blue box, Windows, appears around the terminal and the shell. Inside it the teal bash shell carries on as before: WSL runs a real Linux shell inside Windows.',
    },
    'reading-the-prompt': {
      camera: { position: [0, 2.6, 6.5], target: [0, 1.4, 0] },
      highlight: ['prompt'],
      keyTerm: 'Prompt',
      description:
        'Along the bottom of the terminal, four yellow pieces light up from left to right: who you are, the computer’s name, the folder you’re in, and the dollar sign that means the shell is ready.',
    },
    'practice-repo': {
      camera: { position: [-3, 4, 8.5], target: [-1.5, 1, 0] },
      highlight: ['practice-folder'],
      keyTerm: 'Practice folder',
      description:
        'On the floor to the left, an orange stack of folders rises up: the café’s practice folder, with its menus, orders and logs, built by one script.',
    },
    'command-anatomy': {
      camera: { position: [0, 3, 7.5], target: [0, 0.8, 1.5] },
      highlight: ['command-parts'],
      keyTerm: 'Command, option, argument',
      description:
        'In front of the shell, a command splits into three blocks in a row: a purple command first, then a yellow option, then a teal argument. The shell reads them left to right.',
    },
    'getting-help': {
      camera: { position: [3, 3.5, 8.5], target: [1.5, 1.4, 0] },
      highlight: ['manual'],
      keyTerm: 'man and --help',
      description:
        'A tall pink block stands to the right of the terminal like a book: the manual. It glows, ready to explain any command that has a page.',
    },
  },
  hotspots: [
    {
      id: 'terminal',
      label: 'Terminal',
      explanation: 'The window. It shows text and passes on what you type, but understands no commands itself.',
      position: [0, 2.6, -0.4],
    },
    {
      id: 'shell',
      label: 'Shell',
      explanation: 'The program that reads each line you type and runs it: bash on Linux and in WSL, zsh on a Mac.',
      position: [0, 1.1, 0.6],
    },
    {
      id: 'prompt',
      label: 'Prompt',
      explanation: 'sam@laptop:~/learn-cli-practice$ — who you are, which computer, which folder, and $ for "ready".',
      position: [0, 0.55, -0.2],
    },
  ],
});
