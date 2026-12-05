import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Object-Oriented Programming · Inheritance — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. Three identical violet menu items wear coloured kind tags, one of them a pink typo. Then a
 * family tree grows: a violet MenuItem block at the top, an orange Drink and a teal Food below it, joined by slate
 * links. A lamp on each child lights up as its overridden unit_price() and label() take over, the yellow gift card
 * hangs straight from MenuItem, a row of stepping stones climbs Drink → MenuItem → object for the method resolution
 * order, and a pink "type(item) ==" gate in front of the receipt is left for the next Lesson.
 */
export default defineSceneMeta({
  title:
    'A family tree from MenuItem down to Drink and Food, with an overridden method lighting up on each branch, the gift card left as a plain MenuItem, and the method resolution order climbing from Drink to object',
  fallback: {
    image: '/scenes/oop-inheritance.svg',
    alt: 'A family tree. At the top, a grey box labelled object; below it, a violet box labelled MenuItem with name, price, unit_price() and label(). Two branches come down from MenuItem: an orange Drink box, "Drink(MenuItem), size", with a lit lamp reading "unit_price() +50p, label() Large latte", and a teal Food box, "Food(MenuItem), day_old", with a lit lamp reading "unit_price() half, label() Scone (day-old)". Both boxes say "super().__init__(name, price)". A yellow box beside them, "gift-card: a plain MenuItem", hangs straight from MenuItem. A dashed arrow climbs from Drink up to object, labelled "Drink.__mro__: Drink, MenuItem, object". At the bottom, a pink gate in front of the receipt reads "if type(item) == Drink … elif type(item) == Food … elif item.name == gift-card", labelled "left for Lesson 6".',
  },
  initial: {
    camera: { position: [0, 5, 11], target: [0, 1.2, 0] },
    description:
      "Three of the café's menu items stand in a row: a latte, a scone and a gift card. They're the same violet block, the same MenuItem class. Only a small coloured tag on top, the kind string, says which is which.",
  },
  steps: {
    'the-kind-string': {
      camera: { position: [0, 4, 8], target: [0, 1, 0] },
      highlight: ['tags'],
      keyTerm: 'A kind string',
      description:
        'The tags are just strings: "drink", "food" and "gift card". One latte\'s tag turns pink: it says "drnik". Nothing stops it, and the VAT code quietly skips it, charging no VAT at all.',
    },
    'subclass-and-super': {
      camera: { position: [0, 5.5, 11], target: [0, 2, 0] },
      highlight: ['drink', 'food', 'links'],
      keyTerm: 'super().__init__()',
      description:
        'The tags are gone. MenuItem rises to the top of a family tree, and two children grow below it: an orange Drink with a size, and a teal Food that can be day-old. A link up to the parent lights on each: super().__init__() lets MenuItem set the name and check the price first.',
    },
    'overriding-methods': {
      camera: { position: [0, 4, 9], target: [0, 1.2, 0] },
      highlight: ['drink-lamp', 'food-lamp'],
      keyTerm: 'Overriding',
      description:
        'A lamp lights on each branch. Drink\'s own unit_price() and label() take over from the parent\'s: a large latte is "Large latte" at £3.70. Food\'s lamp lights for its own rule: a day-old scone is "Scone (day-old)" at £1.25.',
    },
    'is-a': {
      camera: { position: [3, 4.5, 9], target: [2, 1.5, 0] },
      highlight: ['gift-card'],
      keyTerm: 'Is-a',
      description:
        "A drink is a menu item, and so is a food. The yellow gift card hangs straight from MenuItem: it isn't a drink or food, so it doesn't join either branch. A subclass is only a good fit when the is-a sentence is true.",
    },
    'method-resolution-order': {
      camera: { position: [-3, 5, 9], target: [-1.5, 2.5, 0] },
      highlight: ['mro', 'object'],
      keyTerm: 'Drink.__mro__',
      description:
        'A grey object block appears above MenuItem, and stepping stones climb from Drink, to MenuItem, to object. That is Drink.__mro__: the order Python searches for a method, stopping at the first class that has it.',
    },
    'what-inheritance-leaves': {
      camera: { position: [0, 4, 10], target: [0, 0.6, 2] },
      highlight: ['type-chain'],
      keyTerm: 'Left for Lesson 6',
      description:
        'In front of the receipt stands a pink gate that still checks each item\'s type: "if type(item) == Drink, elif type(item) == Food, elif the name is gift-card". Every item already has a label(), so the next Lesson takes the gate away.',
    },
  },
  hotspots: [],
});
