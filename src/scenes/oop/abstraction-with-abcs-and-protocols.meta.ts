import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Object-Oriented Programming · Abstraction with ABCs & Protocols — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. The till stands in the middle as an orange block. On its left, a
 * stack of if/elif slabs is replaced by a slate PaymentMethod socket with three violet holes, and card (violet),
 * cash (teal) and voucher (yellow) plugs push into it, while a pink cheque plug with no pin is turned away. On its
 * right, a slate Sellable frame has three teal slots (label, unit_price, vat_in); a drink, a food, a gift card and a
 * donation each have three teal prongs and line up to it, a mypy arch rises, and a biscuit with only two prongs turns
 * pink.
 */
export default defineSceneMeta({
  title:
    'A café till with a payment-method socket that card, cash and voucher plugs fit into, and a Sellable frame that anything with the right three prongs fits, checked by mypy',
  fallback: {
    image: '/scenes/oop-abstraction-with-abcs-and-protocols.svg',
    alt: 'Two panels. First, "lesson-7-start": an orange till block with a stack of three slabs beside it, labelled if card, elif cash, elif voucher, and a pink "cheque" ball crashing into the bottom of the stack. Second, "lesson-7-done": on the left of the till, a grey socket labelled "PaymentMethod (ABC)" with three violet holes marked pay; violet Card, teal Cash and yellow LoyaltyVoucher plugs are pushed into it, and a pink Cheque plug with no pin is stopped, marked "TypeError: can\'t instantiate". On the right of the till, a grey frame labelled "Sellable (Protocol)" with three teal slots, label, unit_price and vat_in; Drink, Food, GiftCard and Donation each have three teal prongs and fit. A grey arch labelled mypy spans them, and a pink Biscuit with only two prongs is marked "missing vat_in".',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 0.8, 0] },
    description:
      "The café's till stands in the middle as an orange block. It needs two things from the code around it: a way to take payment, on its left, and things to sell, on its right.",
  },
  steps: {
    'one-function-for-every-way-to-pay': {
      camera: { position: [-2.5, 4.5, 8], target: [-2.5, 0.8, 0] },
      highlight: ['if-chain', 'cheque'],
      keyTerm: 'if/elif chain',
      description:
        'Beside the till is a stack of three slabs: if card, elif cash, elif voucher. A pink ball, the word cheque, falls through every slab and crashes at the bottom, after the receipt has already printed.',
    },
    'an-abstract-base-class': {
      camera: { position: [-3, 4.5, 8], target: [-3.2, 0.8, 0] },
      highlight: ['socket', 'plugs'],
      keyTerm: 'Abstract base class',
      description:
        'The slabs sink away. In their place rises a grey socket, PaymentMethod, with a violet hole for its one abstract method, pay. Three plugs wait in front of it: Card in violet, Cash in teal and LoyaltyVoucher in yellow, each with its own pin.',
    },
    'python-refuses-half-finished-classes': {
      camera: { position: [-3.5, 4.5, 8.5], target: [-3.5, 0.6, 0.4] },
      highlight: ['plugs', 'cheque-plug'],
      keyTerm: 'Concrete class',
      description:
        'Card, Cash and LoyaltyVoucher push into the socket: each has a pay pin, so each is a concrete class. A pink Cheque plug has no pin and is stopped at the edge. Python refuses to make it.',
    },
    'a-protocol-for-anything-sellable': {
      camera: { position: [3, 4.5, 8.5], target: [3.4, 0.6, 0.4] },
      highlight: ['sellable', 'items'],
      keyTerm: 'Protocol',
      description:
        "On the till's other side stands a grey Sellable frame with three teal slots: label, unit_price and vat_in. A drink, a food, a gift card and a donation line up to it. None was built for the frame, but each has three teal prongs in the right places, so each fits.",
    },
    'mypy-checks-the-protocol': {
      camera: { position: [3.5, 5.5, 9.5], target: [3.4, 1, 0.4] },
      highlight: ['mypy', 'biscuit'],
      keyTerm: 'mypy',
      description:
        'A grey arch, mypy, rises over the Sellable side. A biscuit arrives with only two prongs, and turns pink under the arch: it is missing vat_in, and mypy says so before the code runs.',
    },
    'abc-or-protocol': {
      camera: { position: [0, 7, 12.5], target: [0, 0.8, 0.4] },
      highlight: ['socket', 'sellable'],
      keyTerm: 'ABC or Protocol',
      description:
        "Both sides at once. On the left, plugs fit the socket because they were made for it: an ABC. On the right, things fit the frame because they're the right shape: a Protocol. The till depends on the socket and the frame, never on a single plug.",
    },
  },
  hotspots: [],
});
