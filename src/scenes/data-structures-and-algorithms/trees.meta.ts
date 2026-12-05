import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Data Structures & Algorithms · Trees — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café’s menu standing as a tree of sections, groups and items, beside a binary search tree of loyalty points that is bushy when members join shuffled and one long staircase when they join in points order',
  fallback: {
    image: '/scenes/data-structures-and-algorithms-trees.svg',
    alt: 'Three panels. First, "The menu is a tree": Menu at the top, Drinks and Food below it, then the groups Coffee, Tea and Cold Drinks under Drinks and Pastries, Sandwiches and Cakes under Food, with Tea opened to show its four teas as leaves. Labels point to the root, a branch and a leaf. Second, "A binary search tree": 50 at the top, 30 on its left and 70 on its right, 60 under 70 on the left; the path 50, 70, 60 is drawn in bold and labelled "find(60): 3 nodes". Underneath, "fewer go left, the same or more go right". Third, "Added in points order": 20, 30, 40, 50, 60, 70, 80, each one down and to the right of the last in one long staircase, labelled "one long line: n levels, find is O(n)".',
  },
  initial: {
    camera: { position: [0, 3.5, 15], target: [0, 2.4, 0] },
    description:
      'A single purple block, the café’s menu, stands on the left. On the right is empty floor where a binary search tree will grow.',
  },
  steps: {
    'the-menu-is-a-tree': {
      camera: { position: [-4, 2.8, 9], target: [-4, 2.4, 0] },
      highlight: ['root', 'leaves'],
      keyTerm: 'Root and leaves',
      description:
        'The menu opens downwards into a tree: Menu at the top is the root, then two sections, then six groups, joined by thin grey branches. The small yellow items at the bottom glow: they are the leaves, nodes with no children.',
    },
    'nodes-by-hand': {
      camera: { position: [-4, 2.8, 9], target: [-4, 2.4, 0] },
      highlight: ['branches'],
      keyTerm: 'Node',
      description:
        'Each block is one node: a small object holding its name and a list of its children. The sections and groups glow. Each is a node with children of its own, built by from_dict calling itself.',
    },
    'walking-the-menu': {
      camera: { position: [-5, 3, 8], target: [-5, 2.4, 0] },
      highlight: ['subtree'],
      keyTerm: 'Depth-first, pre-order',
      description:
        'A depth-first walk starts at Menu and dives straight down: Menu, Drinks, Coffee, then Espresso, all lit along the left edge. The Tea group and its items also glow: a subtree, which outline prints as indented text.',
    },
    'binary-search-trees': {
      camera: { position: [4, 3, 8.5], target: [4, 3, 0] },
      highlight: ['path'],
      keyTerm: 'Binary search tree',
      description:
        'On the right, four orange members: 50 at the root, 30 to its left, 70 to its right, and 60 below 70 on the left. The path 50, 70, 60 glows: finding 60 looks at only three nodes, because fewer points go left and more go right.',
    },
    'balanced-and-unbalanced': {
      camera: { position: [4, 2.8, 10], target: [4, 2.6, 0] },
      highlight: ['line'],
      keyTerm: 'Unbalanced',
      description:
        'Seven members added lowest first: every one goes right of the last, and the tree slides into one long pink staircase, as many levels high as it has members. Finding the top member now means visiting every node.',
    },
    'trees-in-python': {
      camera: { position: [4, 3.5, 10], target: [4, 2, 1] },
      highlight: ['sorted-list'],
      keyTerm: 'bisect',
      description:
        'The members are bushy again, three levels high. In front of them, the same seven points stand in a sorted row on the floor, each a little taller than the last: a plain sorted list, which bisect searches in the same few steps.',
    },
    'trees-everywhere': {
      camera: { position: [0, 5, 14], target: [0, 2.4, -1] },
      highlight: ['b-tree', 'root'],
      keyTerm: 'B-tree',
      description:
        'At the back rises a short, wide tree: a B-tree, the shape of a database index, with many keys in each wide node so it stays only two levels high. In front, the menu tree is the same shape as folders and JSON.',
    },
  },
  hotspots: [],
});
