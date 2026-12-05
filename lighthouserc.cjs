// Lighthouse CI (PRD §12, issue #23): Performance ≥ 90 on Course pages and a
// perfect SEO score on every page fail the build; Lesson page performance and
// accessibility scores are reported as warnings.

// Every page Lighthouse checks. CI splits them into shards that run side by side: LHCI_SHARD=2/5 checks the second
// of five slices (every fifth page from the second); without it, every page is checked.
const URLS = [
  '/',
  '/courses/docker/',
  '/courses/docker/why-containers/',
  '/courses/git/',
  '/courses/git/branches/',
  '/courses/docker/docker-compose/',
  '/courses/kubernetes-fundamentals/',
  '/courses/kubernetes-fundamentals/ingress/',
  '/courses/kafka/',
  '/courses/kafka/producers/',
];
const [shard, shards] = (process.env.LHCI_SHARD ?? '1/1').split('/').map(Number);
const url = URLS.filter((_, i) => i % shards === shard - 1);

module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      url,
      numberOfRuns: 3,
      settings: { chromeFlags: '--no-sandbox' },
    },
    assert: {
      assertMatrix: [
        {
          matchingUrlPattern: '.*',
          assertions: {
            'categories:seo': ['error', { minScore: 1 }],
            'categories:best-practices': ['warn', { minScore: 1 }],
          },
        },
        {
          matchingUrlPattern: '/courses/[^/]+/$',
          assertions: {
            'categories:performance': ['error', { minScore: 0.9, aggregationMethod: 'median-run' }],
            'categories:accessibility': ['warn', { minScore: 1 }],
          },
        },
        {
          matchingUrlPattern: '/courses/[^/]+/[^/]+/$',
          assertions: {
            'categories:performance': ['warn', { minScore: 0.9, aggregationMethod: 'median-run' }],
            'categories:accessibility': ['warn', { minScore: 1 }],
          },
        },
      ],
    },
    upload: { target: 'filesystem', outputDir: '.lighthouseci' },
  },
};
