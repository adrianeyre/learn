import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Design Patterns · What Patterns Are (and Aren't) — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A recipe card beside many different cakes made from it',
  fallback: {
    image: '/scenes/design-patterns-what-patterns-are-and-aren-t.svg',
    alt: 'On the left, a recipe card on a stand, with four coloured lines labelled name, problem, solution and consequences. Behind it, a book with three bands: creational, structural and behavioural. On the right, five cakes on a bench, each a different size and colour but all the same shape: a plate, two layers and a topping. Small pink flags among the cakes mark the problems in the café code that later Lessons fix.',
  },
  initial: {
    camera: { position: [0, 3.5, 10], target: [0, 1.2, 0] },
    description:
      'A yellow recipe card stands on a grey stand on the left. On the right sit five cakes, each on a grey plate, made of two layers and a topping.',
  },
  steps: {
    'what-a-pattern-is': {
      camera: { position: [-1.5, 2.8, 7], target: [-1.5, 1.4, 0] },
      highlight: ['card'],
      keyTerm: 'Design pattern',
      description:
        'The recipe card lights up. Its four coloured lines are the four parts of a pattern: a purple name, a pink problem, a teal solution and orange consequences. One cake sits beside it, made by following the card.',
    },
    'where-patterns-come-from': {
      camera: { position: [-2.5, 3, 7], target: [-3, 1.2, 0] },
      highlight: ['book'],
      keyTerm: 'Gang of Four',
      description:
        'A book appears behind the recipe card: the Gang of Four catalogue of 23 patterns, in three coloured bands. Orange is creational, teal is structural and purple is behavioural.',
    },
    'what-patterns-arent': {
      camera: { position: [1.2, 3.2, 8], target: [1.2, 0.8, 0] },
      highlight: ['cakes'],
      keyTerm: 'A recipe, not a cake',
      description:
        'All five cakes light up. Each is a different size and colour, but each has the same shape: a plate, two layers and a topping. The card describes the shape; it is not a cake you can copy.',
    },
    'the-practice-repository': {
      camera: { position: [1.2, 3.5, 9], target: [1.2, 1, 0] },
      highlight: ['bench'],
      keyTerm: 'Practice Repository',
      description:
        'A long grey bench slides under the cakes and lifts them up. It stands for the café’s practice repository, the code every Lesson in the Course works on.',
    },
    'a-shared-vocabulary': {
      camera: { position: [-2, 2.8, 7.5], target: [-2.2, 1.2, 0] },
      highlight: ['people', 'name-line'],
      keyTerm: 'Shared vocabulary',
      description:
        'Two people stand in front of the recipe card, and its purple name line glows. Because both know the pattern’s name, one word is enough for them to picture the same design.',
    },
    'tour-the-cafe': {
      camera: { position: [1.2, 3.5, 8.5], target: [1.2, 1.2, 0] },
      highlight: ['problems'],
      keyTerm: 'Problems that keep coming up',
      description:
        'Four small pink flags pop up among the cakes on the bench. Each marks a problem in the café’s starting code: the discount chain, the kitchen wired to two screens, add-ons as flags and status strings.',
    },
  },
  hotspots: [
    {
      id: 'recipe-card',
      label: 'Recipe card',
      explanation: 'A pattern: a name, a problem, a solution and its consequences.',
      position: [-3, 2.8, 0.2],
    },
    {
      id: 'cakes',
      label: 'Cakes',
      explanation: 'Different code made from the same pattern: the same shape, never a copy.',
      position: [1.4, 1.4, 0],
    },
  ],
});
