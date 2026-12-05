import { defineSceneMeta } from '../../lib/scene/types';

/**
 * The Command Line · Permissions & Ownership — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A file, its nine permission switches for user, group and others, and its owner',
  fallback: {
    image: '/scenes/command-line-permissions-ownership.svg',
    alt: 'The permission string -rw-r--r-- drawn as a type box and nine switches in three coloured groups: user (purple), group (teal) and others (orange), with read, write and execute in each. Under each group, its chmod digit: 6, 4 and 4. Beside it, a file owned by Sam with an arrow to Priya labelled sudo chown, and a yellow band labelled root above everything.',
  },
  initial: {
    camera: { position: [0, 4, 8], target: [0, 0.5, 0] },
    description:
      'A purple file stands at the back. In front of it, a grey type block and nine switches in three coloured groups: purple for the user, teal for the group and orange for others.',
  },
  steps: {
    'read-ls-l': {
      camera: { position: [0, 3.5, 7], target: [0, 0.4, 0.5] },
      highlight: ['string'],
      keyTerm: 'Permission string',
      description:
        'The type block and the nine switches glow: the ten characters at the start of an ls -l line. Raised switches are permissions that are given; flat grey ones are dashes.',
    },
    'user-group-others': {
      camera: { position: [0, 4, 7.5], target: [0, 0.4, 0.5] },
      highlight: ['groups'],
      keyTerm: 'User, group, others',
      description:
        'The switches show till.conf, rw-rw-rw-. In every group, the read and write switches are raised and only execute is flat: everyone can read and change the PIN.',
    },
    'x-on-folders': {
      camera: { position: [1.5, 4, 7.5], target: [0, 0.6, -0.4] },
      highlight: ['folder'],
      keyTerm: 'x on a folder',
      description:
        'The file becomes a see-through teal folder with three files inside. The switches show rwxr-xr-x, and the three execute switches glow: x is what lets you go into the folder.',
    },
    'chmod-symbolic': {
      camera: { position: [-1.5, 3, 6.5], target: [-1.8, 0.4, 0.8] },
      highlight: ['user-x'],
      keyTerm: 'chmod u+x',
      description:
        'The user’s execute switch rises and glows, and nothing else moves: chmod u+x changes one permission and leaves the rest, giving rwxr--r--.',
    },
    'chmod-octal': {
      camera: { position: [0, 4.5, 8], target: [0, 0.4, 1.2] },
      highlight: ['digits'],
      keyTerm: 'chmod 600',
      description:
        'The switches show rw-------. In front of each group, a yellow tower shows its digit: the user’s tower is 6 high (4 for read plus 2 for write), and the group’s and others’ towers are flat zeros.',
    },
    'owners-and-chown': {
      camera: { position: [0.5, 4, 8], target: [0.5, 0.6, -0.6] },
      highlight: ['owner'],
      keyTerm: 'chown',
      description:
        'The file moves from Sam, the purple figure on the left, to Priya, the pink figure on the right, who glows: chown has made Priya the owner.',
    },
    'when-to-sudo': {
      camera: { position: [0, 5.5, 9], target: [0, 1.2, -0.8] },
      highlight: ['root'],
      keyTerm: 'sudo',
      description:
        'A see-through yellow band, root, hovers above everything. Root can reach every file whatever its switches say, which is why sudo is powerful and risky.',
    },
  },
  hotspots: [
    {
      id: 'switches',
      label: 'Permission switches',
      explanation:
        'Nine switches in three groups of three: read, write and execute for the user, the group and others. Raised means given; flat means a dash in ls -l.',
      position: [0, 0.8, 1],
    },
    {
      id: 'type',
      label: 'Type',
      explanation: 'The first character of the permission string: - for an ordinary file, d for a directory.',
      position: [-3.5, 0.5, 1],
    },
    {
      id: 'owner',
      label: 'Owner',
      explanation:
        'Every file has one owner and one group. Sam owns the café’s files. Only root can give a file to another user, so chown needs sudo.',
      position: [-2.2, 1.5, -1.2],
    },
  ],
});
