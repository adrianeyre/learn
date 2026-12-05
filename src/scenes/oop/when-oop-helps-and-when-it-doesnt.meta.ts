import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Object-Oriented Programming · When OOP Helps (and When It Doesn't) — Scene data (no Three.js): per-Step camera
 * and descriptions, and the static fallback picture. A long slate rail is a sliding scale with three pads: teal for
 * a plain function on the left, yellow for a dataclass in the middle, violet for a class with behaviour on the right.
 * The café's pieces stand along it: row on the left; Milk, Extra and the menu items in the middle; Order and the
 * payment classes on the right. Two pink blocks, PriceFormatter and ReceiptPrinter, stand on the right too, with
 * getter and setter tabs and a Formatter layer on top. They are picked out one sign at a time, then slide back to
 * the function pad and turn teal, and four signposts light up beyond the rail: the Courses to take next.
 */
export default defineSceneMeta({
  title:
    "A sliding scale from a plain function, through a dataclass, to a full class with behaviour, with the café till's pieces placed along it and two needless classes sliding back to become functions",
  fallback: {
    image: '/scenes/oop-when-oop-helps-and-when-it-doesnt.svg',
    alt: 'A sliding scale drawn as a long rail with three zones: "Plain function" on the left in teal, "Dataclass" in the middle in yellow, and "Class with behaviour" on the right in violet. On the function zone stand format_price, row and receipt. On the dataclass zone stand Milk and Extra, then MenuItem, Drink and Food. On the class zone stand Order and PaymentMethod with Card, Cash and LoyaltyVoucher. Above the class zone, faded pink outlines of PriceFormatter, with a Formatter layer and get and set tabs, and ReceiptPrinter, with arrows pointing back to format_price and receipt on the function zone, labelled "lesson-10-start to lesson-10-done". Beyond the rail, four signposts read SOLID Principles, Design Patterns, Domain-Driven Design and Functional Programming Concepts.',
  },
  initial: {
    camera: { position: [0, 6, 12], target: [0, 0.8, 0] },
    description:
      "A long rail is a sliding scale. On the left, a teal pad: a plain function. In the middle, a yellow pad: a dataclass. On the right, a violet pad: a class with behaviour. The café's pieces stand along it, each where its job puts it.",
  },
  steps: {
    'a-teammates-change': {
      camera: { position: [3.5, 4.5, 8], target: [3.5, 1, 0] },
      highlight: ['price-formatter', 'receipt-printer'],
      keyTerm: 'Over-engineering',
      description:
        'Two pink blocks have arrived on the class pad: PriceFormatter and ReceiptPrinter. A teammate wrapped two small helper functions in classes. The tests still pass, but is each one a class that earns its keep?',
    },
    'classes-with-one-method': {
      camera: { position: [3, 3.5, 6], target: [3, 1, 0] },
      highlight: ['one-method'],
      keyTerm: 'One method',
      description:
        "A single small stub glows on each pink block: its one working method. Make the object, call that method, throw it away. Nothing is remembered between calls, so it's a function in disguise.",
    },
    'getters-and-setters': {
      camera: { position: [3.5, 3.5, 6], target: [3.5, 1.2, 0] },
      highlight: ['tabs'],
      keyTerm: 'Getters and setters',
      description:
        'Thin get and set tabs stick out of both pink blocks. They only read and write one attribute, protect no rule, and nobody calls the setters at all.',
    },
    'deep-hierarchies': {
      camera: { position: [3, 4.5, 6.5], target: [3, 1.8, 0] },
      highlight: ['formatter-abc'],
      keyTerm: 'One-child hierarchy',
      description:
        'A Formatter layer sits on top of PriceFormatter: an abstract base class with only one child, kept for "one day". Compare PaymentMethod beside it, whose three children really do pay in different ways.',
    },
    'objects-or-functions': {
      camera: { position: [0, 7, 11], target: [0, 0.4, 0] },
      highlight: ['pads'],
      keyTerm: 'A sliding scale',
      description:
        'The three pads glow in turn. A plain function for a calculation, a dataclass for named values, a class for state, rules and several kinds that behave differently. Start on the left, and move right only when the code asks you to.',
    },
    'simplify-and-review': {
      camera: { position: [-1, 5.5, 11], target: [-1, 0.8, 0] },
      highlight: ['price-formatter', 'receipt-printer'],
      keyTerm: 'Simplify',
      description:
        'The tabs and the Formatter layer drop away, and the two pink blocks slide all the way back to the function pad, turning teal: format_price and receipt again. Every receipt prints exactly as before.',
    },
    'where-next': {
      camera: { position: [0, 6.5, 13], target: [0, 1, -2.5] },
      highlight: ['signposts'],
      keyTerm: 'Where next',
      description:
        'Beyond the rail, four signposts light up: SOLID Principles, Design Patterns, Domain-Driven Design and Functional Programming Concepts. This Course taught the mechanics; these teach how to design with them.',
    },
  },
  hotspots: [],
});
