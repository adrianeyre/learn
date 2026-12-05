import { defineSceneMeta } from '../../lib/scene/types';

/**
 * AWS CDK in TypeScript · Environments & Configuration — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'One CDK app, its settings in cdk.json, and the dev and prod Stages it makes from the same code, each in an account and Region, each with its own checks',
  fallback: {
    image: '/scenes/aws-cdk-environments-configuration.svg',
    alt: "On the left, a grey App block, and beside it a cream cdk.json card listing cafe:account 111111111111, cafe:region eu-west-2, and dev and prod settings. A small pink -c card floats above it. Arrows run from the App to two see-through purple platforms on a large grey floor tile labelled account 111111111111, eu-west-2. The front platform, Dev, holds a yellow Messaging stack and an orange Cafe stack (Dev-Messaging and Dev-Cafe). The back platform, Prod, holds the same two stacks plus three teal tables marked kept. A see-through teal fence surrounds each platform, labelled Aspect and cdk-nag inside each Stage. A pink dashed frame around both platforms is labelled '**' selects these; an empty grey square at the top of the app is labelled --all finds nothing here.",
  },
  initial: {
    camera: { position: [0, 8, 13], target: [0, 0.5, 0] },
    description:
      "The café's app as Aspects & cdk-nag left it: the App on the left, and its two stacks, CafeMessaging and Cafe, made straight on the App with no environment.",
  },
  steps: {
    'agnostic-or-specific': {
      camera: { position: [2, 8, 12], target: [2, 0.3, 0] },
      highlight: ['account', 'stacks'],
      keyTerm: 'Environment',
      description:
        "A large grey floor tile appears on the right: an AWS account in one Region, eu-west-2. The café's two stacks hover beside it, not joined to it: they're environment-agnostic, and would land wherever you're signed in.",
    },
    'settings-in-context': {
      camera: { position: [-3, 6, 8], target: [-3.5, 0.8, 0] },
      highlight: ['cdk-json', 'c-flag'],
      keyTerm: 'Context',
      description:
        "A cream card stands beside the App: the context in cdk.json, with the café's account, Region and each copy's settings. A small pink card floats above it: -c, which changes one setting for a single command, without touching the file.",
    },
    stages: {
      camera: { position: [2, 9, 12], target: [2.5, 0.4, 0] },
      highlight: ['dev', 'prod', 'kept-tables'],
      keyTerm: 'Stage',
      description:
        'The two stacks move onto two see-through purple platforms on the account tile: the Dev Stage in front and the Prod Stage behind, made from the same code. Only prod has three teal tables marked kept, because its keepData setting is true.',
    },
    'selecting-stacks': {
      camera: { position: [0, 10, 12], target: [1, 0.3, 0] },
      highlight: ['selector', 'empty-top'],
      keyTerm: "'**'",
      description:
        "A pink frame surrounds both platforms: what '**' selects, every stack in every Stage. Next to the App, the empty square where the stacks used to be glows: that's all --all and a plain cdk synth look at, and there's nothing there now.",
    },
    'checks-at-the-stage-edge': {
      camera: { position: [3, 7, 11], target: [3, 0.6, 0] },
      highlight: ['fences'],
      keyTerm: 'Checks inside each Stage',
      description:
        "A see-through teal fence rises around each platform: the Aspect and cdk-nag, added inside every Stage, because checks added to the App stop at a Stage's edge. Now every copy of the café is checked.",
    },
  },
  hotspots: [],
});
