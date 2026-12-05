import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Bash Scripting · Linting & Testing Scripts — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café’s stock check as a stack of script lines: shellcheck scans it and flags risky lines, bats tests run it and tick off what it does, and one check script runs both before every change',
  fallback: {
    image: '/scenes/bash-scripting-linting-testing-scripts.svg',
    alt: 'Three panels. First, "Lint": a purple shellcheck scanner passes over a stack of grey script lines; four lines carry flags with their codes, SC2046, SC2162, SC2053 and SC2086, and the SC2053 flag is pink because it is a real bug, where "s*" matches scones. Second, "Test": the bats test bench runs the script and checks its exit code and output; five test blocks sit in a row, four with teal ticks and one pink cross where the bug was put back on purpose. Third, "Check before you change": scripts/check.sh is a yellow gate with the scanner and the test row behind it; lint passes, then ten tests pass, and only then does a change go through.',
  },
  initial: {
    camera: { position: [0, 4.5, 9.5], target: [0, 1, 0] },
    description:
      'A stack of grey slabs stands on the left: the lines of the café’s stock check, changed in a hurry on Saturday night. An empty bench on the right is waiting for tests.',
  },
  steps: {
    'hasty-change': {
      camera: { position: [-1, 4, 8], target: [-2, 1.2, 0] },
      highlight: ['bug'],
      keyTerm: 'Lint and test',
      description:
        'One slab in the middle of the stock check glows pink: the line where "s*" is treated as a pattern, so asking for s* reports on the scones. Nothing in the script warns anyone about it.',
    },
    'install-the-tools': {
      camera: { position: [0, 4, 8.5], target: [0, 0.8, 0] },
      highlight: ['tools'],
      keyTerm: 'Pinned tools',
      description:
        'Two tool blocks arrive on the floor: purple for shellcheck 0.12.0 and orange for bats-core 1.14.0. Everyone working on the café’s scripts uses these exact versions.',
    },
    'read-shellcheck': {
      camera: { position: [-0.5, 4, 8], target: [-1.6, 1.2, 0] },
      highlight: ['scanner', 'flags'],
      keyTerm: 'shellcheck',
      description:
        'A purple scanner slides down in front of the script, reading every line without running it. Four lines get a flag beside them: one warning each, with its line number, code and how serious it is. The flag on the bug line is pink.',
    },
    'look-up-a-code': {
      camera: { position: [0, 4, 7.5], target: [-0.6, 1.4, 0] },
      highlight: ['wiki', 'flags'],
      keyTerm: 'Warning code',
      description:
        'A yellow page opens beside the pink flag: the shellcheck wiki page for SC2053, with the problem, the fix and the reason. Every code, such as SC2086 or SC2162, has a page like it.',
    },
    'fix-the-warnings': {
      camera: { position: [-0.5, 4, 8], target: [-1.6, 1.2, 0] },
      highlight: ['flags'],
      keyTerm: 'Fix one at a time',
      description:
        'Three flags disappear as their lines are fixed, one at a time, and the bug line turns grey again. One small flag is left, on the line that still uses [ ].',
    },
    'house-rules': {
      camera: { position: [-1, 4.5, 8], target: [-2, 1.8, 0] },
      highlight: ['rc'],
      keyTerm: '.shellcheckrc',
      description:
        'A small purple block sits on top of the script: .shellcheckrc, the café’s house rules. It switches on two optional checks, the last flags are fixed with [[ ]], and every line is clean.',
    },
    'bats-tests': {
      camera: { position: [1.5, 4, 8], target: [1.8, 0.8, 0] },
      highlight: ['tests'],
      keyTerm: 'bats test',
      description:
        'Five teal blocks line up on the test bench: one bats test each. Each runs the stock check, then checks its exit code ($status) and what it printed ($output). The fourth turns pink when the bug is put back on purpose, then teal again once it is fixed.',
    },
    'check-before-changing': {
      camera: { position: [0, 5, 10], target: [0, 1, 0.6] },
      highlight: ['check', 'tests', 'scanner'],
      keyTerm: 'scripts/check.sh',
      description:
        'A yellow gate stands in front of everything: scripts/check.sh. It runs the scanner over every script, then all ten tests. Only when both pass does a change go through, before and after every edit.',
    },
  },
  hotspots: [
    {
      id: 'script',
      label: 'The stock check',
      explanation:
        'scripts/stock-check.sh, one slab per line. shellcheck reads these lines without running them; the bats tests run the whole script.',
      position: [-2, 2.6, 0],
    },
    {
      id: 'scanner',
      label: 'shellcheck',
      explanation:
        'A linter: it flags risky lines with a code such as SC2053. Look a code up at https://www.shellcheck.net/wiki/ followed by the code.',
      position: [-0.6, 1.6, 0.8],
    },
    {
      id: 'test-bench',
      label: 'bats tests',
      explanation:
        'Each test uses run, then checks $status (the exit code) and $output or ${lines[@]} (what the script printed).',
      position: [2.2, 0.8, 0],
    },
  ],
});
