import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Object-Oriented Programming · Special Methods & Dataclasses — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. Two identical receipt slips stand side by side, each with its own
 * violet name post ("first" and "second"): two objects. A bar between them is pink while == only checks identity and
 * turns teal once __eq__ compares values. Label plates appear for __repr__ and __str__, matching hash tags lead to
 * one pigeonhole in a slate wall, a row of menu blocks lines up cheapest first, slate frost caps freeze both slips,
 * field blocks stack beside them, and last the order's two "x1" lines merge into one "x2" while two Order boxes keep
 * their own posts, because identity matters for an order.
 */
export default defineSceneMeta({
  title:
    'Two identical café receipts: equal by value, so == says they are the same, but two separate objects, so is says they are different; then the special methods and frozen dataclasses that make equal drinks merge on the receipt',
  fallback: {
    image: '/scenes/oop-special-methods-and-dataclasses.svg',
    alt: 'Two panels. First, "lesson-9-start": two identical receipt slips, each reading "Latte with oat milk £3.60", stand side by side under their own name posts, "first" and "second". A pink bar between them reads "first == second: False", and below, the order\'s dictionary has two lines, "x1" and "x1". Second, "lesson-9-done": the same two slips, now with frost caps marked "frozen", are joined by a teal bar reading "first == second: True", while their name posts still read "first is second: False". Matching hash tags lead to one pigeonhole, and the order\'s dictionary has one line, "x2". Beside them, five menu blocks stand cheapest first, tea to toastie, and two order boxes keep their own name posts, captioned "Two orders are still two orders".',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 1, 0] },
    description:
      'Two receipt slips stand side by side. Each says "Latte with oat milk, £3.60", and each has its own violet name post, first and second. They hold the same data, but they are two separate objects.',
  },
  steps: {
    'two-equal-drinks': {
      camera: { position: [0, 4.5, 8.5], target: [0, 1, 0] },
      highlight: ['equals-bar', 'order-lines'],
      keyTerm: 'Identity vs equality',
      description:
        'A pink bar joins the two slips: first == second is False, because without __eq__, == only asks whether they are the very same object. To the right, the order files them as two lines, x1 and x1.',
    },
    'repr-and-str': {
      camera: { position: [-0.5, 3.5, 7], target: [0, 1.2, 0] },
      highlight: ['plates'],
      keyTerm: '__repr__ and __str__',
      description:
        "Each slip gets a yellow label plate. __repr__ writes the developer text, Drink(name='latte', ...), and __str__ writes the line people read on the receipt.",
    },
    'eq-and-hash': {
      camera: { position: [0, 5, 9], target: [0, 1.4, -0.5] },
      highlight: ['equals-bar', 'hash-tags', 'pigeonholes'],
      keyTerm: '__eq__ and __hash__',
      description:
        'The bar turns teal: __eq__ now compares values, so the two slips are equal. Each gets a matching hash tag, and both tags lead to the same pigeonhole in the dictionary wall behind. Equal objects, equal hashes.',
    },
    'lt-and-sorting': {
      camera: { position: [0, 4, 9.5], target: [0, 0.6, 2] },
      highlight: ['menu'],
      keyTerm: '__lt__',
      description:
        "In front, five menu blocks line up from shortest to tallest, tea to toastie. Each block's height is its price: __lt__ tells sorted() which comes first.",
    },
    dataclasses: {
      camera: { position: [0, 4.5, 8], target: [0, 1.4, 0] },
      highlight: ['frost'],
      keyTerm: '@dataclass(frozen=True)',
      description:
        'Pale frost caps settle on both slips. @dataclass wrote their __init__, __repr__ and __eq__ from the fields, and frozen=True means nothing can change them now, so they are safe as dictionary keys.',
    },
    'field-and-defaults': {
      camera: { position: [-3, 4, 7.5], target: [-1.8, 1, 0] },
      highlight: ['fields'],
      keyTerm: 'field()',
      description:
        "Beside the first slip, its fields stack up: name, price, size, milk and extras. The ones with defaults sit on top, and field() handles defaults a plain value can't, such as a new list for each object.",
    },
    'the-till-as-dataclasses': {
      camera: { position: [1.5, 5, 10], target: [1.5, 1, 0] },
      highlight: ['order-lines', 'orders'],
      keyTerm: 'Value vs identity',
      description:
        "The order's two x1 lines merge into one x2, because the slips are equal and hash the same. Behind, two Order boxes keep their own name posts: two orders with the same items are still two orders, so Order stays an ordinary class.",
    },
  },
  hotspots: [],
});
