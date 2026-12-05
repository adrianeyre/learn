import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AWS CDK in TypeScript · Writing Your Own Constructs — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café's own CafeService construct: a see-through box holding a table and a function, with props going in, used twice for feedback and specials on the café's one API, and tested on its own in an empty stack",
  fallback: {
    image: '/scenes/aws-cdk-writing-your-own-constructs.svg',
    alt: 'At the back, a purple see-through box labelled CafeService, holding a teal table and an orange function joined by a pink grant, with six small purple prop blocks on its left: api, path, method, entry, access and partitionKey. In front, two copies of the box sit on the café stack: Feedback, a write service on POST /feedback, and Specials, a read service on GET /specials keyed on day. Both plug into one long grey block, the OrdersApi. On the right, a separate grey platform labelled empty test stack holds one more copy of the box, with a green lamp: the construct tested on its own.',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
    description: "The café's stack, with its one long grey API along the front, ready for new services.",
  },
  steps: {
    'what-is-a-construct': {
      camera: { position: [0, 6, 10], target: [0, 1, -3] },
      highlight: ['blueprint'],
      keyTerm: 'L3 construct',
      description:
        'A purple see-through box appears at the back: CafeService, an L3 construct. Inside are a teal table and an orange function: several resources, put together to do one job.',
    },
    'design-the-props': {
      camera: { position: [-2, 5, 6], target: [-1, 1, -3] },
      highlight: ['props'],
      keyTerm: 'Props interface',
      description:
        "Six small purple blocks line up on the box's left: its props, api, path, method, entry, access and an optional partitionKey. They're the only part a caller needs to understand.",
    },
    'build-the-construct': {
      camera: { position: [0, 5, 6], target: [0, 1, -3] },
      highlight: ['grant'],
      keyTerm: 'Least privilege inside',
      description:
        "A pink grant joins the function to the table: read or write, never both, chosen from the access prop. The runtime, billing and grant style are the construct's own decisions, made once.",
    },
    'use-it-twice': {
      camera: { position: [0, 7, 11], target: [0, 0.6, 0.8] },
      highlight: ['feedback', 'specials', 'api'],
      keyTerm: 'Reuse',
      description:
        'Two copies rise in front, both plugged into the one grey API: Feedback, writing on POST /feedback, and Specials, reading on GET /specials. Same code, different props, and each copy gets its own logical IDs.',
    },
    'test-it-alone': {
      camera: { position: [4, 6, 9], target: [5, 0.6, 0] },
      highlight: ['test-stack', 'lamp'],
      keyTerm: 'Testing a construct',
      description:
        'On the right, a separate grey platform: an empty test stack with its own small API, holding one more copy of the construct. A green lamp lights up as its tests check the defaults, the options and the error for a bad path.',
    },
    'share-it': {
      camera: { position: [0, 9, 14], target: [0, 0.6, -0.5] },
      highlight: ['blueprint'],
      keyTerm: 'Sharing constructs',
      description:
        'The camera pulls back to show the whole café: one construct, used for every service like it. Published as a package, other apps could use it too.',
    },
  },
  hotspots: [],
});
