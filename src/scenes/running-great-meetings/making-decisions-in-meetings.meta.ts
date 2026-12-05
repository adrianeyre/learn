import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Running Great Meetings · Making Decisions in Meetings — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Five ways for a group to decide, with consent chosen and a Fist to Five check',
  fallback: {
    image: '/scenes/running-great-meetings-making-decisions-in-meetings.svg',
    alt: 'Five blocks in a row, each a little taller than the last, for five ways to decide: you decide alone (orange), you decide after asking (yellow), majority vote (grey), consent (teal) and consensus (pink). You, a purple figure, stand at the teal consent block, where a proposal sits on top. Four grey figures, Rosa, Tomasz, Alex and Kwame, stand in front of it, each with a bar showing their Fist to Five: Rosa a short bar, the others tall bars. A second piece added to the proposal shows it was improved after Rosa’s objection.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 0.6, 0] },
    description:
      'Five blocks stand in a row, each a little taller than the last: orange, yellow, grey, teal and pink. You, the purple figure, stand in front of the row, with Rosa, Tomasz, Alex and Kwame, four grey figures, nearby.',
  },
  steps: {
    'decide-how-to-decide': {
      camera: { position: [0, 4, 10], target: [0, 0.8, 1] },
      highlight: ['you'],
      keyTerm: 'Decide how to decide',
      description:
        'You stand in front of the five blocks, facing the team, before the discussion starts. Your first job is to say which way the group will decide.',
    },
    'ways-to-decide': {
      camera: { position: [0, 5, 9], target: [0, 0.6, 0] },
      highlight: ['ways'],
      keyTerm: 'Ways to decide',
      description:
        'All five blocks glow. From left to right, more people share the decision: you decide alone (orange), you decide after asking (yellow), majority vote (grey), consent (teal) and consensus (pink).',
    },
    consent: {
      camera: { position: [2, 4, 8], target: [1.6, 0.8, 0] },
      highlight: ['consent', 'proposal'],
      keyTerm: 'Consent',
      description:
        'You move to the teal consent block, and a proposal appears on top of it. It goes ahead unless someone has a reasoned objection: good enough for now, safe enough to try.',
    },
    'fist-to-five': {
      camera: { position: [1.6, 3.5, 8], target: [1.6, 0.6, 2] },
      highlight: ['hands'],
      keyTerm: 'Fist to Five',
      description:
        'In front of the consent block, a bar rises beside each of the four team members, all at the same time, showing their Fist to Five. Tomasz, Alex and Kwame show tall bars. Rosa’s bar is short: she has a serious concern.',
    },
    'objections-are-information': {
      camera: { position: [1.6, 3.5, 7.5], target: [1.6, 0.8, 1] },
      highlight: ['rosa', 'proposal'],
      keyTerm: 'Objection as information',
      description:
        'Rosa’s short bar glows. Her objection is treated as information, and a second piece joins the proposal on the consent block: the proposal has been improved so it is safe enough to try.',
    },
  },
  hotspots: [],
});
