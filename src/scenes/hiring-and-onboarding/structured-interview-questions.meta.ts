import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Hiring & Onboarding · Structured Interview Questions — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A structured interview question, its STAR answer and a scale for scoring it, for the café’s Sunday barista role',
  fallback: {
    image: '/scenes/hiring-and-onboarding-structured-interview-questions.svg',
    alt: 'On the left, two question blocks: a violet behavioural question, tell me about a time you had a long queue, and a pink situational question, what would you do if the queue reached the door. The same question card sits in front of each of three grey candidates on the right. From the behavioural question runs a row of four teal answer blocks: Situation, Task, Action and Result. In front, a yellow staircase of five steps is the scoring scale, with anchors at 1, 3 and 5, and a violet marker shows the answer scoring 4. Off to one side, two faded orange blocks, a brain-teaser and a personal question, are left out.',
  },
  initial: {
    camera: { position: [0, 7, 9], target: [0, 0, 0] },
    description:
      'A violet question block stands on the left. Three grey candidates wait on the right, each about to be interviewed for the café’s Sunday barista role.',
  },
  steps: {
    'why-structure-works': {
      camera: { position: [1, 6, 8.5], target: [1, 0, 0] },
      highlight: ['same-question'],
      keyTerm: 'Same questions for everyone',
      description:
        'A small violet card, the same question, appears in front of each of the three candidates. Every candidate hears the same job-related questions, so you compare like with like.',
    },
    'behavioural-and-situational': {
      camera: { position: [-2.5, 4.5, 6.5], target: [-3, 0.3, 0] },
      highlight: ['behavioural', 'situational'],
      keyTerm: 'Behavioural and situational',
      description:
        'The question splits in two. The violet block is a behavioural question about what someone has done: tell me about a time you had a long queue. The pink block is a situational question about what they would do: the queue reaches the door, what would you do?',
    },
    'star-answers': {
      camera: { position: [-1, 5, 6.5], target: [-1, 0.2, -0.7] },
      highlight: ['star'],
      keyTerm: 'STAR',
      description:
        'Four teal blocks line up from the behavioural question: the answer’s Situation, Task, Action and Result. The third block, the Action, is what the candidate actually did, and it’s what you listen for most.',
    },
    'what-good-looks-like': {
      camera: { position: [0, 5, 7.5], target: [-0.4, 0.4, 1.2] },
      highlight: ['anchors', 'score'],
      keyTerm: 'Agree what good looks like',
      description:
        'A yellow staircase of five steps rises in front: the scoring scale. Steps 1, 3 and 5 glow, the anchors you agreed before the interviews. A violet marker settles on step 4: this answer scores 4.',
    },
    'questions-to-avoid': {
      camera: { position: [-3, 5, 7], target: [-3.5, 0.3, 1.5] },
      highlight: ['avoid'],
      keyTerm: 'Leave it out',
      description:
        'Two orange blocks rise beside the questions, a brain-teaser and a personal question, then fade. They aren’t about the job, so they’re left out of the interview.',
    },
  },
  hotspots: [],
});
