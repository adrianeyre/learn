import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SOLID Principles · Interface Segregation — Scene data (no Three.js): per-Step camera and
 * captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'One fat kitchen device interface broken into small ones that each device really uses',
  fallback: {
    image: '/scenes/solid-interface-segregation.svg',
    alt: 'Left: one fat KitchenDevice interface with four jobs, brew, steam milk, toast and descale. The coffee machine, kettle and toaster must all take every job, so the ones they cannot do are faked, and closing time crashes on the toaster. Right: four small interfaces. The coffee machine takes brew, steam milk and descale; the kettle takes brew and descale; the toaster takes only toast. Closing time asks only for descalable devices.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.8, -0.5] },
    description:
      'A long purple slab at the back, the KitchenDevice interface. In front, three devices: a tall grey coffee machine, a short kettle and a wide, low toaster. Each one carries four small coloured cubes, one for each job.',
  },
  steps: {
    'fat-interface': {
      camera: { position: [0, 6, 10], target: [0, 0.8, -0.5] },
      highlight: ['interface'],
      keyTerm: 'Fat interface',
      description:
        'The long purple slab glows: one KitchenDevice interface with four jobs, orange for brew, teal for steam milk, yellow for toast and pink for descale. Every device carries all four cubes.',
    },
    'forced-stubs': {
      camera: { position: [3, 5, 8], target: [1.5, 0.8, 0] },
      highlight: ['stubs', 'closing'],
      keyTerm: 'Stub',
      description:
        "The cubes for jobs a device can't do turn see-through: these are stubs. The toaster has three. A teal closing time block at the front calls descale on every device, and the toaster's see-through pink cube glows where it crashes.",
    },
    'small-interfaces': {
      camera: { position: [0, 6.5, 9.5], target: [0, 0.8, -1] },
      highlight: ['interfaces'],
      keyTerm: 'Small interfaces',
      description:
        'The purple slab breaks into four small slabs, one per job: orange Brewer, teal MilkSteamer, yellow ToastMaker and pink Descalable. The see-through stubs vanish. The coffee machine keeps three cubes, the kettle two and the toaster just one.',
    },
    'clients-ask-for-less': {
      camera: { position: [-2, 5, 8.5], target: [-0.5, 0.8, 0] },
      highlight: ['descalable', 'closing', 'coffee', 'kettle'],
      keyTerm: 'Client',
      description:
        'The teal closing time block asks only for the pink Descalable slab. The coffee machine and kettle glow: they are the only devices on its list. The toaster stays dim and is never asked to descale.',
    },
    'isp-and-lsp': {
      camera: { position: [4, 4.5, 7], target: [2.5, 0.8, 0] },
      highlight: ['toaster'],
      keyTerm: 'No broken promises',
      description:
        'Close up on the toaster, carrying only its yellow toast cube. It makes one promise and keeps it, so it can go anywhere a ToastMaker is wanted.',
    },
  },
  hotspots: [],
});
