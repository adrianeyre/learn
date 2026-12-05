import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Building High-Performing Teams · How Teams Grow — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'Tuckman’s stages as stepping stones, with the team moving along them and slipping back when the order screen arrives',
  fallback: {
    image: '/scenes/building-high-performing-teams-how-teams-grow.svg',
    alt: 'Five stepping stones in a row, rising like stairs from left to right and then dropping at the end: forming in yellow, storming in pink, norming in teal, performing in orange at the top, and adjourning in grey, low down at the far end. A dashed arrow loops back from performing to storming, labelled new order screen. Rosa and Kwame, two grey figures, stand apart on the storming stone with a small screen between them, and you, a purple figure, stand beside them.',
  },
  initial: {
    camera: { position: [0, 5, 11], target: [0, 0.8, 0] },
    description:
      'A row of stepping stones rises from left to right. You, the purple figure, stand with Rosa and Kwame, two grey figures, at the start.',
  },
  steps: {
    forming: {
      camera: { position: [-3, 3.5, 7], target: [-4, 0.8, 0] },
      highlight: ['forming', 'you'],
      keyTerm: 'Forming',
      description:
        'The first stone, yellow, glows: forming. The team stands close to you, polite and unsure, looking to you for direction. Being clear about what the team is for and who does what helps most here.',
    },
    storming: {
      camera: { position: [-1.5, 3.5, 7], target: [-2, 0.8, 0] },
      highlight: ['storming', 'screen'],
      keyTerm: 'Storming',
      description:
        'The team steps up onto the pink stone: storming. A small screen appears and Rosa and Kwame move apart on either side of it. Differences come out. It is normal, and you help keep it about the work.',
    },
    norming: {
      camera: { position: [0, 3.8, 7], target: [0, 1, 0] },
      highlight: ['norming', 'team'],
      keyTerm: 'Norming',
      description:
        'The team steps up onto the teal stone: norming. Rosa and Kwame stand side by side again. They have agreed how to use the screen, and the new way of working is written down.',
    },
    performing: {
      camera: { position: [1.5, 4, 7], target: [2, 1.2, 0] },
      highlight: ['performing'],
      keyTerm: 'Performing',
      description:
        'The team climbs onto the orange stone, the highest: performing. You step back to the edge. The team sorts its own problems, and your job is to give it room and bring in what it needs from outside.',
    },
    'moving-back-and-adjourning': {
      camera: { position: [0, 6, 12], target: [0, 0.8, 0] },
      highlight: ['loop', 'adjourning'],
      keyTerm: 'Moving back, and adjourning',
      description:
        'A dashed path glows from the orange stone back to the pink one: when something changes, teams slip back a stage, and the team stands on storming again. At the far end a low grey stone rises: adjourning, when a team’s work ends.',
    },
  },
  hotspots: [],
});
