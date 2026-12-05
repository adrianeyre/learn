import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Wellbeing & Resilience · Building Team Resilience — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Minimise, manage and mend: the café team moving through before, during and after a busy spell',
  fallback: {
    image: '/scenes/wellbeing-and-resilience-building-team-resilience.svg',
    alt: 'Three floor zones in a row, left to right. The teal zone, minimise, holds small yellow plan blocks: last year’s lessons, cross-training and agreed roles. The orange zone, manage, has a tall pink block behind it for the pressure of the Christmas rush, with the four team members, Rosa, Tomasz, Alex and Mei, standing close together in front of it. The violet zone, mend, holds a small yellow block for what the team learnt. A thin path runs along the back from mend to minimise, showing that what the team learns feeds the next plan.',
  },
  initial: {
    camera: { position: [0, 8, 10], target: [0, 0, 0] },
    description:
      'Three flat zones lie in a row: teal on the left, orange in the middle and violet on the right. Four grey figures, the café team, stand together in the middle.',
  },
  steps: {
    'what-team-resilience-is': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['team', 'zones'],
      keyTerm: 'Team resilience',
      description:
        'The four team members, Rosa, Tomasz, Alex and Mei, glow together, and so do the three zones: minimise before pressure, manage during it and mend after it. Resilience is something the team builds together.',
    },
    minimise: {
      camera: { position: [-3.5, 5, 7], target: [-3.5, 0.3, 0] },
      highlight: ['plans'],
      keyTerm: 'Minimise',
      description:
        'The team gathers in the teal zone, before the Christmas rush. Three small yellow blocks appear: lessons from last year, cross-training so more people know the steam valve trick, and roles agreed in a huddle.',
    },
    manage: {
      camera: { position: [0, 5, 8], target: [0, 1, 0] },
      highlight: ['pressure', 'team'],
      keyTerm: 'Manage',
      description:
        'A tall pink block rises behind the orange zone: the pressure of the rush. The team stands close together in front of it, sharing the load, re-planning in a quick huddle and watching out for each other.',
    },
    mend: {
      camera: { position: [3.5, 5, 7], target: [3.5, 0.3, 0] },
      highlight: ['lesson'],
      keyTerm: 'Mend',
      description:
        'The pressure sinks away. The team moves to the violet zone, spread out and resting. A small yellow block appears: what the team learnt in its debrief.',
    },
    'making-it-a-habit': {
      camera: { position: [0, 9, 9], target: [0, 0, -0.5] },
      highlight: ['loop', 'lesson'],
      keyTerm: 'A habit, not a drill',
      description:
        'A thin path appears along the back, from mend to minimise, and the yellow lesson block travels along it into the teal zone. The team is back where it started, ready for the next busy spell, and better prepared.',
    },
  },
  hotspots: [],
});
