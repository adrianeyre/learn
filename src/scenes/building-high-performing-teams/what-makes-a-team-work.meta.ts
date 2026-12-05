import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Building High-Performing Teams · What Makes a Team Work — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Hackman’s five conditions as pillars rising behind the café team',
  fallback: {
    image: '/scenes/building-high-performing-teams-what-makes-a-team-work.svg',
    alt: 'Six figures stand together on a raised platform with a clear edge: you, in purple, and five grey team members. Behind them stand five pillars in a row, one for each of Hackman’s conditions: a teal pillar for a real team, an orange pillar for a compelling direction, a yellow pillar for the right structure, a pink pillar for a supportive setting and a purple pillar for good coaching. An orange arrow on the floor points ahead of the team, showing the direction they share.',
  },
  initial: {
    camera: { position: [0, 5, 11], target: [0, 0.8, 0] },
    description:
      'Five grey figures stand apart on an empty floor, each on their own, with you, the purple figure, among them. Nothing links them yet.',
  },
  steps: {
    'a-real-team': {
      camera: { position: [0, 4.5, 9], target: [0, 0.6, 0.5] },
      highlight: ['platform', 'real-team'],
      keyTerm: 'A real team',
      description:
        'The figures step together onto one platform with a clear edge, and a teal pillar rises behind them: a real team. Everyone knows who is in it, they need each other to do the work, and they stay together long enough to learn how.',
    },
    'a-compelling-direction': {
      camera: { position: [-2, 5, 9], target: [0, 0.6, 0] },
      highlight: ['direction', 'arrow'],
      keyTerm: 'A compelling direction',
      description:
        'An orange pillar rises beside the teal one, and an orange arrow appears on the floor in front of the team: a compelling direction. It is clear, stretching and matters, and it points everyone the same way.',
    },
    'the-right-structure': {
      camera: { position: [0, 5, 9], target: [0, 1, -1] },
      highlight: ['structure'],
      keyTerm: 'The right structure',
      description:
        'A yellow pillar rises next: the right structure. The right people and number, work the team can own, and a few clear norms about how it works together.',
    },
    'setting-and-coaching': {
      camera: { position: [2, 5, 9], target: [0.5, 1, -1] },
      highlight: ['setting', 'coaching', 'you'],
      keyTerm: 'Setting and coaching',
      description:
        'A pink pillar rises for a supportive setting: information, training, tools and recognition for team work. Then a purple pillar rises for good coaching, and you glow: helping the team at the right moments is part of your job.',
    },
    'what-google-found': {
      camera: { position: [0, 6.5, 11], target: [0, 0.8, -0.5] },
      highlight: ['pillars', 'team'],
      keyTerm: 'How, not who',
      description:
        'All five pillars glow together behind the team. Google’s Project Aristotle found that how a team works together matters more than who is in it. The conditions are what you can change.',
    },
  },
  hotspots: [],
});
