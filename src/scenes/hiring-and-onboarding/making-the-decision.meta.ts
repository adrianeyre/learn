import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Hiring & Onboarding · Making the Decision — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'An interview scorecard as a grid of criteria and candidates, filled by three people scoring on their own',
  fallback: {
    image: '/scenes/hiring-and-onboarding-making-the-decision.svg',
    alt: 'A scorecard laid out as a grid on the floor: three criteria down the side, reliable on Sundays, friendly with customers and calm in a rush, and three candidates across the top, Sam, Candidate B and Candidate C. A teal bar stands in each square, its height the score. Sam’s column is tallest, with 5, 4 and 5. Candidate B has 3, 4 and 2, and Candidate C has 3, 3 and 3. Behind the grid stand three grey figures, you, Tomasz and Rosa, each with their own small scorecard. A faded orange cloud above Candidate B is the great vibe, set aside because it isn’t evidence. Sam’s column glows: she is chosen, and Candidate C is the reserve.',
  },
  initial: {
    camera: { position: [0, 7.5, 8.5], target: [0, 0, 0] },
    description:
      'An empty scorecard lies on the floor: three rows for the criteria and three columns for the candidates. Three grey figures, you, Tomasz and Rosa, stand behind it.',
  },
  steps: {
    'noise-in-hiring': {
      camera: { position: [0, 4.5, 6], target: [0, 0.8, 0] },
      highlight: ['noise'],
      keyTerm: 'Noise',
      description:
        'Above the middle square, three orange markers float at very different heights: three people’s scores for the same answer. That scatter is noise. Nobody sees it until the scores are side by side.',
    },
    'score-alone-first': {
      camera: { position: [0, 5, 6], target: [0, 0.5, -2.6] },
      highlight: ['judges', 'own-cards'],
      keyTerm: 'Score alone first',
      description:
        'In front of each of the three figures, a small scorecard of its own fills with bars. You, Tomasz and Rosa each score every candidate alone, before anyone talks.',
    },
    'the-scorecard': {
      camera: { position: [0, 7.5, 8.5], target: [0, 0, 0] },
      highlight: ['grid'],
      keyTerm: 'Scorecard',
      description:
        'The three small scorecards come together on the big grid. A teal bar rises in every square, its height the score: criteria down the side, candidates across the top. Each part is scored before anyone takes an overall view.',
    },
    'discuss-the-evidence': {
      camera: { position: [4.5, 5, 5], target: [0, 0.3, 1.3] },
      highlight: ['rush-row'],
      keyTerm: 'Criterion by criterion',
      description:
        'One row glows: calm in a rush. The discussion goes one criterion at a time, comparing every candidate on it. Sam scores 5, Candidate B 2 and Candidate C 3.',
    },
    'beyond-the-vibe': {
      camera: { position: [0, 5.5, 7], target: [0, 1.2, 0] },
      highlight: ['vibe'],
      keyTerm: 'Vibe or evidence?',
      description:
        'An orange cloud floats above Candidate B: the great vibe. It isn’t evidence for any criterion, so it fades. Only what candidates said and did stays on the scorecard.',
    },
    deciding: {
      camera: { position: [-3.5, 6, 7], target: [-1.5, 0.4, 0] },
      highlight: ['sam'],
      keyTerm: 'Decide on the evidence',
      description:
        'Sam’s column glows, the strongest across every criterion, and the other columns dim. Candidate C, who also meets the bar, is the reserve.',
    },
  },
  hotspots: [],
});
