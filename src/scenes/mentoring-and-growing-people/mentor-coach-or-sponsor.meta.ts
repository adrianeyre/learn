import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Mentoring & Growing People · Mentor, Coach or Sponsor? — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A spectrum from telling to opening doors, with your stance moving along it',
  fallback: {
    image: '/scenes/mentoring-and-growing-people-mentor-coach-or-sponsor.svg',
    alt: 'A long track on the floor with four coloured stops, left to right: telling (orange), suggesting (yellow), asking (teal) and opening doors (pink). Under the first two is the word mentor, under asking the word coach, and under opening doors the word sponsor. You, a purple figure, stand at asking. A see-through copy of you stands at telling, where you would be in the morning rush. Mei, a grey figure, faces you from in front of the track, and Rosa, another grey figure, waits at the opening doors end.',
  },
  initial: {
    camera: { position: [0, 4, 11], target: [0, 0.6, 0] },
    description:
      'A long track lies on the floor with four coloured stops: orange, yellow, teal and pink, from left to right. You, the purple figure, stand in the middle of the track. Mei, a grey figure, waits in front of it.',
  },
  steps: {
    'three-ways-to-help': {
      camera: { position: [0, 5, 11], target: [0, 0.4, 0] },
      highlight: ['stops'],
      keyTerm: 'Mentor, coach, sponsor',
      description:
        'All four stops glow. The orange and yellow stops on the left are mentoring: sharing your experience. The teal stop is coaching: helping Mei find her own answer. The pink stop on the right is sponsoring: using your influence for her.',
    },
    'telling-to-asking': {
      camera: { position: [-1.5, 3.5, 9], target: [-1, 0.6, 0] },
      highlight: ['you', 'telling-to-asking'],
      keyTerm: 'Directive to non-directive',
      description:
        'You start at the orange stop, telling, and walk right through yellow, suggesting, to teal, asking. The three stops glow as the spectrum runs from directive, where you give the answer, to non-directive, where Mei finds it.',
    },
    'opening-doors': {
      camera: { position: [2.5, 3.5, 9], target: [2.5, 0.6, 0] },
      highlight: ['you', 'rosa', 'door'],
      keyTerm: 'Opening doors',
      description:
        'You move on to the pink stop at the far right, opening doors. Rosa, a grey figure, appears beside it, and a pink bridge links Mei to Rosa: you are using your influence to connect Mei with someone who can help.',
    },
    'choosing-for-the-moment': {
      camera: { position: [0, 4, 11], target: [0, 0.6, 0] },
      highlight: ['you', 'ghost'],
      keyTerm: 'Right help, right moment',
      description:
        'You stand at the teal stop, asking, for a quiet hour after the rush. A see-through copy of you stands at the orange stop, telling: in the middle of the rush, a quick answer was the right help. No stop is best; you move along the track to fit the person and the moment.',
    },
  },
  hotspots: [],
});
