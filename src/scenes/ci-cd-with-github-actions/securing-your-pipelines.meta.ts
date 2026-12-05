import { defineSceneMeta } from '../../lib/scene/types';

/**
 * CI/CD with GitHub Actions · Securing Your Pipelines — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture. A slate pipeline platform holds three jobs (test, publish, deploy), each with a
 * violet action on it. Pink threats wait on the left. Yellow pins cap the actions, a teal Dependabot block stands
 * beside them, each job gets a key (slate read, orange write), a slate wall shuts out the fork's pull request, a teal
 * env box holds the untrusted title, and a yellow OIDC token travels from the deploy job to a violet cloud.
 */
export default defineSceneMeta({
  title:
    'A pipeline of three jobs is locked down one door at a time: pinned actions, Dependabot, read-only keys, a wall against pull_request_target, an env box for untrusted text, and a short-lived OIDC token to the cloud',
  fallback: {
    image: '/scenes/ci-cd-with-github-actions-securing-your-pipelines.svg',
    alt: 'A slate platform labelled pipeline holds three jobs: test, publish and deploy. Each has a violet action block with a yellow pin on top labelled "@sha # v7.0.1", and a teal block beside them is labelled Dependabot. Each job has a key: test\'s is slate, labelled "contents: read", publish\'s is orange, labelled "packages: write", and deploy\'s is yellow, labelled "id-token: write". On the left, a slate wall labelled "no pull_request_target" stops a pink block labelled "fork\'s code", and a pink block labelled "PR title" sits inside a teal box labelled env. On the right, a yellow token labelled "OIDC: sub = repo:you/learn-cafe-ci:environment:production" travels from the deploy job to a violet cloud.',
  },
  initial: {
    camera: { position: [0, 6.5, 13], target: [0, 0.8, 0] },
    description: 'An empty floor, where the café’s pipeline will stand.',
  },
  steps: {
    'the-pipeline-is-a-target': {
      camera: { position: [-1.5, 6, 12], target: [-1, 0.8, 0] },
      highlight: ['threats'],
      keyTerm: 'Supply chain attack',
      description:
        "The pipeline appears with three jobs, each running a violet action, and pink threats gather on the left: changed actions, stolen secrets, a stranger's code and injected commands.",
    },
    'pin-to-a-sha': {
      camera: { position: [0, 5, 9], target: [0, 1.2, 0] },
      highlight: ['pins'],
      keyTerm: 'Commit SHA',
      description:
        'A yellow pin drops onto each violet action: it is pinned to a full commit SHA, so the code it runs can never be swapped under it.',
    },
    dependabot: {
      camera: { position: [-2.5, 5, 9], target: [-2.5, 0.8, 0] },
      highlight: ['dependabot'],
      keyTerm: 'Dependabot',
      description:
        'A teal block stands beside the pipeline: Dependabot, which checks the pins every week and opens a pull request when a new version comes out.',
    },
    'least-privilege': {
      camera: { position: [0, 5, 9], target: [0, 0.8, 0] },
      highlight: ['keys'],
      keyTerm: 'permissions',
      description:
        'A key appears on each job: slate, read-only, for the test job, and orange, packages: write, only for the publish job. Least privilege.',
    },
    'pull-request-target': {
      camera: { position: [-4, 5, 10], target: [-4.5, 0.8, 0] },
      highlight: ['wall'],
      keyTerm: 'pull_request_target',
      description:
        "A slate wall rises on the left and stops a pink block: a fork's code never runs with the café's secrets, because the pipeline doesn't use pull_request_target.",
    },
    'untrusted-input': {
      camera: { position: [-4, 5, 10], target: [-4, 0.8, 0.5] },
      highlight: ['env-box'],
      keyTerm: 'Script injection',
      description:
        "A pink block, a pull request's title, is boxed inside a teal env box: it reaches the script as text in a variable, never as commands.",
    },
    oidc: {
      camera: { position: [4, 5, 10], target: [4, 1, 0] },
      highlight: ['token', 'cloud'],
      keyTerm: 'OIDC',
      description:
        'The deploy job gets a yellow key, id-token: write, and a short-lived yellow token travels to a violet cloud, which checks who it is from. No stored cloud key anywhere.',
    },
    'push-the-secured-pipeline': {
      camera: { position: [0, 6.5, 13], target: [0, 0.8, 0] },
      highlight: ['jobs'],
      keyTerm: 'Secured pipeline',
      description:
        'The whole pipeline, locked down: pinned, kept fresh, read-only by default, closed to strangers’ code and injected text, and deploying with OIDC. The jobs turn teal as the run goes green.',
    },
  },
  hotspots: [],
});
