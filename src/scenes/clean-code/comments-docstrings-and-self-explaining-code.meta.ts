import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Clean Code · Comments, Docstrings & Self-Explaining Code — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. Four functions from receipts.py stand in a row with grey comment
 * tags floating over them. Comments that repeat the code fade away, wrong ones flash pink, the kitchen comment is
 * replaced by a small is_drink block, the VAT comment turns teal as a "why" comment worth keeping, and upright violet
 * docstring plaques rise in front of each public function. The private helper steps back, and a teal light shows the
 * docstring check passes.
 */
export default defineSceneMeta({
  title:
    'Comments that repeat the code fading away above four café functions, while a well-named is_drink function, one "why" comment and a docstring on each public function remain',
  fallback: {
    image: '/scenes/clean-code-comments-docstrings-and-self-explaining-code.svg',
    alt: 'Two panels. First, "Comments": four function boxes, make_receipt, kitchen_ticket, discount_for and total_lines, each with grey comment tags floating above: "# make the receipt" and "#print(DEBUG)" on make_receipt, "# kitchen only needs food" on kitchen_ticket, "# 10% off for students and staff" in pink because it is wrong, and "# add VAT" in pink because it is wrong too. Second, "Self-explaining": the repeating and wrong comment tags are gone. Each public function has a violet docstring plaque in front, such as "Return the customer\'s receipt for an order, as text." kitchen_ticket has a new small box beside it, is_drink, with its own docstring. The private _total_lines box stands back, with one teal tag kept: "# Prices already include VAT: VAT is 1/6". A teal light reads "All checks passed!".',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 1, 0.5] },
    description:
      'Four functions from the café’s receipts.py stand in a row: make_receipt, kitchen_ticket, discount_for and the total lines. Grey comment tags float above them.',
  },
  steps: {
    'why-not-what': {
      camera: { position: [0, 5, 8.5], target: [0, 1.3, 0] },
      highlight: ['comments'],
      keyTerm: 'Why, not what',
      description:
        'The comment tags light up. Most of them only repeat what the function below already says, like "make the receipt" floating over make_receipt.',
    },
    'wrong-comments': {
      camera: { position: [2, 5, 8.5], target: [2, 1.3, 0] },
      highlight: ['wrong'],
      keyTerm: 'Wrong comments',
      description:
        'Two tags flash pink because they are untrue: "10% off for students and staff" over a discount that gives staff 25%, and "add VAT" over code that adds nothing. Over make_receipt, the repeating comment and the switched-off debug line fade away.',
    },
    'replace-with-names': {
      camera: { position: [-1.5, 4.5, 7.5], target: [-1.5, 0.8, 0] },
      highlight: ['is-drink'],
      keyTerm: 'A name instead of a comment',
      description:
        'The "kitchen only needs food" tag fades from kitchen_ticket, and a small teal block rises beside it: is_drink, a function whose name says the same thing and stays true.',
    },
    'comments-worth-keeping': {
      camera: { position: [4, 4.5, 7.5], target: [4, 1, 0] },
      highlight: ['why'],
      keyTerm: 'Why comments',
      description:
        'The pink "add VAT" tag turns teal and stays: it now explains why the code divides the total by 6, because the prices already include VAT.',
    },
    'docstrings-pep-257': {
      camera: { position: [0, 4.5, 8.5], target: [0, 0.8, 0.8] },
      highlight: ['docstrings'],
      keyTerm: 'PEP 257 docstrings',
      description:
        'Upright violet plaques rise in front of make_receipt, kitchen_ticket and discount_for: their docstrings, which help() and editors show to callers. The wrong discount comment fades as its docstring appears.',
    },
    'what-goes-in-a-docstring': {
      camera: { position: [-4, 4, 6.5], target: [-4, 0.7, 0.8] },
      highlight: ['detail'],
      keyTerm: 'What goes in',
      description:
        'make_receipt’s plaque grows a second, lower panel under its one-line summary: the detail a caller needs, such as which discount codes work and that the card is not changed.',
    },
    'public-functions-first': {
      camera: { position: [2, 5, 8.5], target: [2, 0.8, 0] },
      highlight: ['private', 'check'],
      keyTerm: 'Public functions',
      description:
        'The total lines helper steps back and turns grey: it is private, _total_lines, and needs no docstring. is_drink gets a small plaque of its own, and a teal light comes on: ruff finds no public function without a docstring.',
    },
    'keep-them-true': {
      camera: { position: [0, 6, 10], target: [0, 1, 0.5] },
      highlight: ['docstrings', 'why', 'is-drink'],
      keyTerm: 'Keep them true',
      description:
        'What remains: four public functions with docstrings, one well-named is_drink, and one teal "why" comment. Every repeating and wrong comment has gone.',
    },
  },
  hotspots: [],
});
