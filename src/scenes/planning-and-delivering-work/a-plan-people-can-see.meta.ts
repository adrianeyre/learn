import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Planning & Delivering Work · A Plan People Can See — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The counter refit weekend as a Gantt chart, with milestones and the critical path',
  fallback: {
    image: '/scenes/planning-and-delivering-work-a-plan-people-can-see.svg',
    alt: 'A Gantt chart of the counter refit across Saturday, Sunday and Monday, in half days. Five orange bars step down from left to right like a staircase, joined by short links: take out the old counter (Saturday morning), fit the new counter (Saturday afternoon), fit and test the espresso machine (Sunday morning), move the till and order screens (Sunday afternoon) and train the team (all of Monday). They are labelled as the critical path, which fills the whole weekend. A teal bar for painting the counter front sits on Monday morning, inside a pale band from Saturday evening to Monday evening showing its slack. Four yellow milestone markers stand along the top: counter in (Saturday evening), coffee flowing (Sunday midday), till taking payments (Sunday evening) and ready to open (Monday evening). A pink marker after Monday shows the doors opening on Tuesday at 7 o’clock. Small pink tags by coffee flowing and ready to open show when Alex’s posts go out.',
  },
  initial: {
    camera: { position: [0, 8, 9], target: [0, 0, -0.5] },
    description:
      'Three pale strips lie side by side across the floor: Saturday, Sunday and Monday, the long weekend the café is closed. A pink marker at the far right stands for the doors opening at 7 o’clock on Tuesday.',
  },
  steps: {
    'set-milestones': {
      camera: { position: [0, 4.5, 4], target: [0.5, 0.4, -3] },
      highlight: ['milestones'],
      keyTerm: 'Milestones',
      description:
        'Four yellow markers rise along the back of the weekend: counter in on Saturday evening, coffee flowing on Sunday midday, till taking payments on Sunday evening and ready to open on Monday evening. Each is a result anyone could check, not a task.',
    },
    'map-the-dependencies': {
      camera: { position: [0, 8, 8], target: [0, 0, -0.5] },
      highlight: ['tasks', 'links'],
      keyTerm: 'Dependencies',
      description:
        'Six grey bars appear, one row per task, each as long as the task takes. Short purple links join each task to the one waiting for it: old counter, then new counter, then the espresso machine, then the till, then the training. Painting sits on its own row; it only needs the new counter in.',
    },
    'find-the-critical-path': {
      camera: { position: [-1, 7, 7.5], target: [0, 0, -0.6] },
      highlight: ['critical'],
      keyTerm: 'Critical path',
      description:
        'Five bars turn orange: old counter, new counter, machine, till and training. Added together they take three days, the whole weekend, so this longest chain is the critical path. If any of them runs late, the reopening runs late.',
    },
    'slack-and-float': {
      camera: { position: [2, 4.5, 6], target: [1.5, 0, 1.6] },
      highlight: ['paint', 'slack'],
      keyTerm: 'Slack',
      description:
        'The painting bar turns teal, and a pale band appears around it, from Saturday evening to Monday evening. Painting takes half a day but can happen anywhere in that band: a day and a half of slack. It sits on Monday morning, when Rosa is free.',
    },
    'draw-a-gantt-chart': {
      camera: { position: [0, 11, 3.5], target: [0, 0, -0.5] },
      highlight: ['days'],
      keyTerm: 'Gantt chart',
      description:
        'Seen from above, the whole plan reads like a Gantt chart: time runs left to right across Saturday, Sunday and Monday, each task is a bar, the milestones stand along the top, and the orange critical path steps down like a staircase.',
    },
    'share-the-plan': {
      camera: { position: [-3, 6, 8.5], target: [-1.5, 0.5, -0.5] },
      highlight: ['team', 'posts'],
      keyTerm: 'Shared plan',
      description:
        'You, in purple, stand beside the plan with Alex, Martin and Kwame. Two small pink tags appear by the coffee flowing and ready to open milestones: Alex’s posts go out when those milestones are reached, so every post promises only what is certain.',
    },
  },
  hotspots: [],
});
