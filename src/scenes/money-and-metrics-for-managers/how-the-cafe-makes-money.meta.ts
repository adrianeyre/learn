import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Money & Metrics for Managers · How the Café Makes Money — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The Business Model Canvas for the Learn Café, with revenue, costs and profit',
  fallback: {
    image: '/scenes/money-and-metrics-for-managers-how-the-cafe-makes-money.svg',
    alt: 'The Business Model Canvas as a wall of nine panels. Across the top, from left to right: Key Partners (purple); Key Activities above Key Resources (purple); Value Propositions in the middle (pink); Customer Relationships above Channels (teal); and Customer Segments (teal). Along the bottom: Cost Structure (orange) under the left half and Revenue Streams (yellow) under the right half. Small grey markers show where the team’s work shows up: Tomasz’s opening routine on Key Activities, Rosa’s regulars on Customer Relationships, Kwame’s app and Alex’s posts on Channels, and milk waste on Cost Structure. Beside the canvas, a yellow bar for revenue of £120,000 stands next to an orange bar for costs of £114,000, with a thin pink slice on top of the costs bar showing the £6,000 profit.',
  },
  initial: {
    camera: { position: [0.6, 2.6, 12], target: [0.6, 2, 0] },
    description:
      'An empty wall stands ready for the Learn Café’s Business Model Canvas. Nothing has been filled in yet.',
  },
  steps: {
    'the-whole-business-on-one-page': {
      camera: { position: [0, 2.4, 11], target: [0, 2.2, 0] },
      highlight: ['canvas'],
      keyTerm: 'Business Model Canvas',
      description:
        'Nine panels rise to form the canvas. Customers are on the right in teal, with Value Propositions in pink in the middle. What it takes to deliver is on the left in purple. The money runs along the bottom: Cost Structure in orange and Revenue Streams in yellow.',
    },
    'customers-and-what-they-value': {
      camera: { position: [2.4, 2.6, 8], target: [2, 2.6, 0] },
      highlight: ['customers', 'value'],
      keyTerm: 'Customer Segments',
      description:
        'The right of the canvas glows: Customer Segments (commuters, regulars who sit in, people buying beans), Channels and Customer Relationships in teal, and the Value Propositions panel in pink: why each group chooses the café.',
    },
    'what-it-takes-to-deliver': {
      camera: { position: [-2.4, 2.4, 8], target: [-2.4, 2.2, 0] },
      highlight: ['deliver', 'costs'],
      keyTerm: 'Key Resources',
      description:
        'The left of the canvas glows: Key Partners, Key Activities and Key Resources in purple. The orange Cost Structure panel underneath glows too, because every box on this side costs money.',
    },
    'revenue-costs-and-profit': {
      camera: { position: [3.6, 2, 9], target: [4.6, 1.4, 0] },
      highlight: ['money', 'profit'],
      keyTerm: 'Profit',
      description:
        'Beside the canvas, a yellow bar shows revenue of £120,000 and an orange bar shows costs of £114,000. A thin pink slice on top of the costs bar makes up the difference: £6,000 of profit, about 5p in every pound.',
    },
    'where-your-teams-work-shows-up': {
      camera: { position: [0.6, 2.4, 10], target: [0.6, 2, 0] },
      highlight: ['team'],
      keyTerm: 'Business model',
      description:
        'Small grey markers settle on the panels where the team’s work shows up: Tomasz’s opening routine on Key Activities, Rosa’s regulars on Customer Relationships, Kwame’s app and Alex’s posts on Channels, and milk waste on Cost Structure.',
    },
  },
  hotspots: [],
});
