import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Test-Driven Development · Testing at the Edges: Time, Randomness & Files — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A clock, a dice and a filing cabinet plugged into the loyalty card through swappable sockets',
  fallback: {
    image: '/scenes/tdd-testing-at-the-edges-time-randomness-and-files.svg',
    alt: 'Left: before. The real clock, a dice and a filing cabinet are stuck straight onto the loyalty card box, and its test light flickers between red and green. Right: after. The clock, the dice and the cabinet sit at the edges, each joined to the box by a cable into its own socket. In the tests, a fake clock, a dice that always rolls 0.05 and a small throwaway folder plug into the same three sockets, and the test light stays green.',
  },
  initial: {
    camera: { position: [0, 4.5, 8.5], target: [0, 1, 0.5] },
    description:
      'A purple box, the loyalty card and its rules, sits in the middle. Stuck straight onto its front are an orange clock, a teal dice and a grey filing cabinet. A test light on top of the box shows red.',
  },
  steps: {
    'hardwired-edges': {
      camera: { position: [2, 4, 6.5], target: [0, 1.2, 0.6] },
      highlight: ['clock', 'dice', 'cabinet', 'light'],
      keyTerm: 'Flaky test',
      description:
        'The orange clock, the teal dice and the grey filing cabinet are stuck straight onto the front of the purple card box, with no way to take them off. The test light on top shows red: the tests pass on one run and fail on the next.',
    },
    'push-to-the-edges': {
      camera: { position: [0, 5.5, 9], target: [0, 0.8, 1.2] },
      highlight: ['sockets', 'cables'],
      keyTerm: 'Pass it in',
      description:
        'The clock, the dice and the cabinet move out to the edges. Three sockets appear on the front of the box, and a cable joins each one to its socket. Yellow test doubles wait at the back. The rules stay in the middle; anything that reaches outside is plugged in.',
    },
    'a-fake-clock': {
      camera: { position: [-3, 4.5, 7.5], target: [-1.5, 0.8, 1.5] },
      highlight: ['fake-clock'],
      keyTerm: 'Fake clock',
      description:
        'The real orange clock is unplugged and moved to the back. A yellow fake clock takes its place in the same socket. A test can wind it forward 91 days in an instant.',
    },
    'choose-the-luck': {
      camera: { position: [0, 4.5, 7.5], target: [0, 0.8, 1.5] },
      highlight: ['fixed-dice'],
      keyTerm: 'Stub',
      description:
        'The real teal dice is swapped for a yellow dice that always rolls the same number, 0.05, so every drink is lucky. The test light turns green and stays green.',
    },
    'files-in-a-temporary-folder': {
      camera: { position: [3, 4.5, 7.5], target: [1.5, 0.8, 1.5] },
      highlight: ['tmp-folder'],
      keyTerm: 'tmp_path',
      description:
        'The grey filing cabinet, with the café’s real cards, is moved to the back. A small throwaway folder from pytest plugs into its socket instead. All three sockets now hold something the tests control.',
    },
  },
  hotspots: [
    {
      id: 'card',
      label: 'Loyalty card',
      explanation: 'The rules for stamps, lucky stamps and free drinks: plain code in the middle.',
      position: [0, 1, 0],
    },
    {
      id: 'sockets',
      label: 'Sockets',
      explanation: 'The clock, luck and file path the card is given, so tests can plug in something else.',
      position: [0, 0.8, 0.9],
    },
  ],
});
