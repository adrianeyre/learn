import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Hiring & Onboarding · The First Two Weeks — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Talya Bauer’s four Cs of onboarding as four stacked blocks, built up around Sam’s first two weeks',
  fallback: {
    image: '/scenes/hiring-and-onboarding-the-first-two-weeks.svg',
    alt: 'Four slabs stacked into a tower, each a building block of onboarding. At the bottom, teal, compliance: the rules, such as allergens and fire exits. Above it, yellow, clarification: the role and what a good Sunday shift looks like. Then pink, culture: how things are done here, such as everyone helping in the rush. On top, violet, connection: the people. Sam, a grey figure, stands beside the tower with Mei, her buddy. In front, a row of shifts across the fortnight mixes all four colours.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [0, 1, 0] },
    description: 'Sam, the new Sunday barista, stands on an empty floor. Her first two weeks are about to begin.',
  },
  steps: {
    'the-four-cs': {
      camera: { position: [0, 5, 9], target: [0, 1, 0] },
      highlight: ['cs'],
      keyTerm: 'The four Cs',
      description:
        'Four slabs stack into a tower: compliance at the bottom in teal, then clarification in yellow, culture in pink and connection in violet on top. Many workplaces build only the bottom one or two.',
    },
    compliance: {
      camera: { position: [2.5, 2.5, 6], target: [0, 0.3, 0] },
      highlight: ['compliance'],
      keyTerm: 'Compliance',
      description:
        'The bottom teal slab glows: compliance, the rules. Allergens, food safety, fire exits and cashing up. Safety comes first, on day one.',
    },
    clarification: {
      camera: { position: [2.5, 3, 6], target: [0, 0.9, 0] },
      highlight: ['clarification'],
      keyTerm: 'Clarification',
      description:
        'The yellow slab glows: clarification, the role. What a good Sunday shift looks like, who does what, and how Sam will know she’s doing well.',
    },
    culture: {
      camera: { position: [2.5, 3.5, 6], target: [0, 1.5, 0] },
      highlight: ['culture'],
      keyTerm: 'Culture',
      description:
        'The pink slab glows: culture, how things are really done here. Knowing the regulars, everyone helping in the rush, and fixing mistakes rather than hiding them.',
    },
    'connection-and-a-buddy': {
      camera: { position: [3, 4, 6.5], target: [1, 1.6, 0] },
      highlight: ['connection', 'mei'],
      keyTerm: 'Connection',
      description:
        'The violet slab on top glows: connection, the people. Mei, Sam’s buddy, steps up beside her, and the people Sam meets on purpose, such as Kwame and Martin, complete the tower.',
    },
    'planning-the-fortnight': {
      camera: { position: [0, 6, 8.5], target: [0, 0.5, 1] },
      highlight: ['fortnight'],
      keyTerm: 'Plan the fortnight',
      description:
        'A row of small blocks appears in front of the tower: Sam’s first Sunday, the week between and her second Sunday. Each mixes all four colours, a little of every C at a time, so she’s never overwhelmed.',
    },
  },
  hotspots: [],
});
