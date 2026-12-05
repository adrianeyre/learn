import { defineSceneMeta } from '../../lib/scene/types';

/**
 * CI/CD with GitHub Actions · What Is CI/CD? — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. Six stage pads stand in a row, like a conveyor: lint, test, build image, staging, approve
 * and production. First one big orange crate (three weeks of changes) arrives with two pink faults inside it; then
 * small boxes take its place, one at a time. CI lights the lint and test pads teal; continuous delivery adds a violet
 * image, a staging pad and a yellow approval gate; continuous deployment lowers the gate. Last, a slate repository
 * slab with a violet .github block appears under the pipeline, and the Learner's copy of the café rises onto it.
 */
export default defineSceneMeta({
  title:
    'A row of pipeline stages, from lint and test to staging and production, with one big risky change replaced by small checked ones, an approval gate that continuous deployment removes, and the café copied onto GitHub',
  fallback: {
    image: '/scenes/ci-cd-with-github-actions-what-is-ci-cd.svg',
    alt: 'Two panels. First, "Big, rare changes": one large orange crate labelled "3 weeks of changes" with two pink faults inside it, waiting in front of six grey stage pads. Second, "Small, checked changes": six pads in a row labelled lint, test, build image, staging, approve and production. Small orange boxes travel along them one at a time. Lint and test glow teal (continuous integration), a violet image block sits on build image, staging is teal, and a yellow gate stands at approve (continuous delivery), drawn dashed to show continuous deployment takes it away. Underneath, a slate slab labelled "your repository on GitHub" holds a violet ".github/workflows" block and the café.',
  },
  initial: {
    camera: { position: [0, 6, 12], target: [0, 0.6, 0] },
    description:
      'Six stage pads stand in a row, like a conveyor belt for changes: lint, test, build image, staging, approve and production. Nothing is moving yet.',
  },
  steps: {
    'big-rare-changes-are-risky': {
      camera: { position: [-3, 5, 9.5], target: [-3, 0.8, 0] },
      highlight: ['crate'],
      keyTerm: 'Big, rare changes',
      description:
        'One big orange crate arrives: three weeks of changes, merged on a Friday. Two pink faults are hidden inside it, and nobody can tell which change put them there.',
    },
    'continuous-integration': {
      camera: { position: [-3, 5, 9.5], target: [-2.5, 0.6, 0] },
      highlight: ['lint', 'test'],
      keyTerm: 'Continuous integration',
      description:
        'The crate is gone. Small boxes, one change each, wait in a queue. The lint and test pads light teal: every small change is checked the moment it is pushed.',
    },
    'continuous-delivery': {
      camera: { position: [1, 5, 10], target: [1, 0.6, 0] },
      highlight: ['image', 'staging', 'gate'],
      keyTerm: 'Continuous delivery',
      description:
        'A checked change becomes a violet image on the build pad and travels on to staging, which lights teal. A yellow gate stands before production: a person decides when to open it.',
    },
    'continuous-deployment': {
      camera: { position: [3, 5, 9.5], target: [3, 0.6, 0] },
      highlight: ['production'],
      keyTerm: 'Continuous deployment',
      description:
        'The yellow gate sinks into the floor. With continuous deployment there is no button: every change that passes every check rolls straight on to production, which lights teal.',
    },
    'the-pipeline': {
      camera: { position: [0, 6, 12], target: [0, 0.6, 0] },
      highlight: ['lint', 'test', 'image', 'staging', 'gate', 'production'],
      keyTerm: 'A pipeline',
      description:
        "The whole pipeline glows: fast checks first, then the image, staging, the approval and production. The Course builds the café's pipeline one stage at a time.",
    },
    'github-actions': {
      camera: { position: [0, 4, 11], target: [0, -0.2, 0] },
      highlight: ['repository', 'workflows'],
      keyTerm: 'GitHub Actions',
      description:
        'A slate slab appears under the pipeline: a repository on GitHub. A violet block on it is the .github/workflows folder, where the pipeline itself is kept, as a file.',
    },
    'copy-the-sample-app': {
      camera: { position: [-4, 4, 9], target: [-4.5, 0.2, 2.2] },
      highlight: ['copy'],
      keyTerm: 'Your own copy',
      description:
        'A copy of the café appears beside the slab, on your computer: start-lesson.sh made it, and the lint and tests pass, the same checks the pipeline will run.',
    },
    'put-it-on-github': {
      camera: { position: [0, 4.5, 11], target: [0, 0, 0.6] },
      highlight: ['copy', 'repository'],
      keyTerm: 'gh repo create',
      description:
        "The café's copy rises onto the repository slab: gh repo create made your repository on GitHub and pushed it there, ready for its first workflow.",
    },
  },
  hotspots: [],
});
