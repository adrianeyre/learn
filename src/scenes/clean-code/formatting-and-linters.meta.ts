import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Clean Code · Formatting & Linters — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A file of code stands like a page: ten lines, jumbled left and right in two clashing colours,
 * one far too long. Pink lint warnings appear in the left margin. A violet pyproject.toml block sets a yellow
 * line-length ruler; ruff format snaps the lines into one tidy shape and splits the long one; --fix and hand fixes
 * clear the warnings until one, marked noqa, turns yellow; and three gates (editor, pre-commit, CI) light up teal.
 */
export default defineSceneMeta({
  title:
    'A messy file of code snapping into one consistent shape as ruff format runs, with lint warnings appearing in the margin and being fixed, and three checkpoints keeping it clean',
  fallback: {
    image: '/scenes/clean-code-formatting-and-linters.svg',
    alt: 'Two panels. First, "lesson-5-start": a page of ten code lines pushed left and right, in clashing orange and violet, with one line running far past a yellow line-length ruler at 100 characters. Six pink warning squares sit in the left margin. Second, "lesson-5-done": the same lines lined up on the left in one colour, the long line split into three shorter lines inside the ruler, a violet pyproject.toml block beside the page, and only one warning left, now yellow and labelled noqa E722. Below, three teal gates labelled editor, pre-commit and CI, with "ruff format --check . and ruff check ." under them.',
  },
  initial: {
    camera: { position: [0, 4.2, 11], target: [0, 2, 0] },
    description:
      "A file of the café's code stands like a page: ten lines, pushed left and right, in two clashing colours, and one of them far too long.",
  },
  steps: {
    'style-arguments-cost-time': {
      camera: { position: [0, 4, 9.5], target: [0, 2, 0] },
      highlight: ['lines'],
      keyTerm: 'One agreed style',
      description:
        "The lines glow. Orange and violet stand for two people's habits, such as single and double quotes, and the lines start wherever each person put them. The reader's eye catches on every difference.",
    },
    'formatter-vs-linter': {
      camera: { position: [-1.5, 4, 9], target: [-1.5, 2, 0] },
      highlight: ['warnings'],
      keyTerm: 'Formatter and linter',
      description:
        'Pink warnings appear in the left margin, one beside each line the linter thinks is a likely mistake. The formatter will fix the layout; the linter points at problems.',
    },
    'configure-ruff': {
      camera: { position: [2, 4, 9.5], target: [1, 1.8, 0] },
      highlight: ['ruler', 'pyproject'],
      keyTerm: 'pyproject.toml',
      description:
        "A violet pyproject.toml block lands beside the page and sets a yellow ruler at the café's line length, 100 characters. With the team's rules, more warnings appear, including one for the line that runs past the ruler.",
    },
    'run-ruff-format': {
      camera: { position: [0, 4, 9.5], target: [0, 2, 0] },
      highlight: ['lines'],
      keyTerm: 'ruff format',
      description:
        'ruff format runs. Every line snaps to the same left edge and takes one colour, and the long line splits into three shorter lines inside the ruler. Two warnings, for the long line and a semicolon, disappear with the mess.',
    },
    'fix-what-ruff-check-reports': {
      camera: { position: [-1.5, 4, 9], target: [-1.5, 2, 0] },
      highlight: ['warnings'],
      keyTerm: 'ruff check --fix',
      description:
        'ruff check --fix clears the unused imports, and the rest are fixed by hand. The warnings drop away one by one, until a single one is left.',
    },
    'silence-a-rule-on-purpose': {
      camera: { position: [-2, 3.2, 7.5], target: [-2.5, 1.5, 0] },
      highlight: ['noqa'],
      keyTerm: 'noqa, with a reason',
      description:
        'The last warning, the bare except, turns from pink to yellow: it is marked noqa E722, with a note saying Lesson 7 will fix it. The linter skips that one line, on purpose.',
    },
    'run-it-everywhere': {
      camera: { position: [0, 5, 12], target: [0, 1.2, 1.2] },
      highlight: ['gates'],
      keyTerm: 'Editor, pre-commit, CI',
      description:
        'Three gates appear in front of the page: the editor, a pre-commit hook and CI. Each lights teal as the tidy file passes through ruff format --check and ruff check.',
    },
  },
  hotspots: [],
});
