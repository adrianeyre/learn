import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Object-Oriented Programming · Polymorphism & Duck Typing — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. A slate receipt block on the left sends the same call, label(), along
 * yellow beams to a row of items on the right: an orange drink and a teal scone standing on a violet MenuItem plinth,
 * and a yellow gift card. Each item's lamp lights in its own colour as it answers. A pink type-check gate first stands
 * in the way, then goes; the gift card steps off the plinth, a donation that inherits from nothing joins the row, and
 * a grey biscuit with no vat_in() turns its beam pink.
 */
export default defineSceneMeta({
  title:
    "One label() call going out from the café's receipt to a drink, a scone and a gift card, each answering in its own way, then a donation that inherits from nothing joining in by duck typing",
  fallback: {
    image: '/scenes/oop-polymorphism-and-duck-typing.svg',
    alt: 'Two panels. First, "lesson-6-start": a grey receipt box on the left sends a call through a pink gate reading "if type(item) == Drink … elif type(item) == Food … elif item.name == gift-card" to three items: an orange Drink, a teal Food, and a yellow gift card, all standing on a violet MenuItem plinth. Second, "lesson-6-done": the gate is gone, and the receipt sends one call, "item.label()", along yellow lines to four items, each answering in a speech label: the Drink says "Large latte", the Food says "Scone (day-old)", a yellow GiftCard standing on its own says "Gift card", and a Donation that inherits from nothing says "Donation". Only the Drink and Food stand on the MenuItem plinth. Below, a grey Biscuit with no vat_in() has a pink line marked "AttributeError".',
  },
  initial: {
    camera: { position: [0, 5, 11], target: [0, 0.8, 0] },
    description:
      "On the left is the café's receipt. On the right, three things the till sells: an orange drink and a teal scone, standing on a violet MenuItem plinth, and a yellow gift card. The receipt needs a label from each.",
  },
  steps: {
    'one-call-many-types': {
      camera: { position: [0, 5, 10], target: [0.5, 0.8, 0] },
      highlight: ['beams', 'lamps'],
      keyTerm: 'Polymorphism',
      description:
        "The receipt sends one call down every yellow beam: unit_price(). Each item's lamp lights in its own colour as it answers: the large drink says 370, the day-old scone 125, the gift card 1000. One call, many answers.",
    },
    'type-checks-are-a-smell': {
      camera: { position: [-1, 4.5, 8.5], target: [-1, 0.8, 0] },
      highlight: ['gate'],
      keyTerm: 'Type checks: a smell',
      description:
        'But for the label, a pink gate stands between the receipt and the items. It asks each one "is your type exactly Drink? exactly Food? is your name gift-card?" before doing anything, and an iced drink, a subclass, would get no answer at all.',
    },
    'let-each-object-answer': {
      camera: { position: [0, 5, 10], target: [0.5, 0.8, 0] },
      highlight: ['beams', 'lamps'],
      keyTerm: 'item.label()',
      description:
        'The gate sinks away. The receipt now sends one call, item.label(), straight down every beam, and each item answers for itself: "Large latte", "Scone (day-old)", "Gift card". The receipt no longer knows which type is which.',
    },
    'duck-typing': {
      camera: { position: [2, 5, 10], target: [2, 0.8, 0] },
      highlight: ['gift-card', 'donation'],
      keyTerm: 'Duck typing',
      description:
        "The gift card steps off the MenuItem plinth: it isn't food or drink. A violet donation that inherits from nothing joins the end of the row. Both still get a beam and light their lamps, because they have label(), unit_price() and vat_in().",
    },
    'when-the-duck-doesnt-quack': {
      camera: { position: [2.5, 4.5, 9], target: [2.5, 0.6, 1.5] },
      highlight: ['biscuit'],
      keyTerm: 'AttributeError',
      description:
        "A grey biscuit with no vat_in() joins in front. The till takes it and totals it, but when the VAT call arrives its beam turns pink and its lamp stays dark: an AttributeError, found only when the method is called. The next Lesson's Protocol catches that earlier.",
    },
  },
  hotspots: [],
});
