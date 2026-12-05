# Continuous integration

[← Back to the README](../README.md)

[`ci.yml`](../.github/workflows/ci.yml) runs on every pull request and every push to `main`. Every check is its own job
and the long ones are sharded, so they run side by side and a run takes about five minutes:

| Job                              | What it does                                                                                     | Needs |
| -------------------------------- | ------------------------------------------------------------------------------------------------ | ----- |
| Plan                             | Works out what this run needs to test ([`scripts/ci/plan.mjs`](../scripts/ci/plan.mjs))          | —     |
| Lint & types                     | ESLint, Prettier and TypeScript                                                                  | —     |
| Unit tests + coverage            | Vitest with V8 coverage; the summary appears on the run page and the report goes to Codecov      | —     |
| Build                            | Content validation, the static build and the Cheatsheet PDFs, uploaded as the `dist` artifact    | —     |
| E2E + axe (courses, site)        | Playwright in two projects, each sharded, in the official Playwright image so no browser install | Build |
| Lighthouse CI (1/5 … 5/5)        | Performance and SEO budgets, two pages per shard                                                 | Build |
| Cheatsheet PDFs (veraPDF)        | PDF/UA check of the Cheatsheet PDFs; a warning only                                              | Build |
| Sample App, Kubernetes, Helm, …  | The Sample App's tests, image, manifests, charts, Kafka events and monitoring stack              | Plan  |
| Practice repos (Linux, macOS)    | Each Practice Repository's `test.sh`, a few suites side by side on each runner                   | Plan  |
| Practice repo (… Linux + Docker) | The Practice Repositories that run their café in Docker, one runner each                         | Plan  |
| Git practice repo (Windows)      | The Git Course's Practice Repository in Git Bash on Windows                                      | Plan  |
| CI result                        | One status check that passes only if every job above passed (use it in branch rules)             | All   |

## What runs when

On `main` every job runs. On a pull request the site's jobs always run, but the Sample App, Practice Repository and
veraPDF jobs run only when the pull request changes their files (or CI itself), so most pull requests skip the slow,
Docker- and macOS-heavy jobs they can't affect.

Practice Repository suites are packed into groups of about the same length by
[`scripts/ci/plan.mjs`](../scripts/ci/plan.mjs), which lists how long each one takes; update it when a suite gets much
longer. [`scripts/ci/practice-suites.sh`](../scripts/ci/practice-suites.sh) runs a group, each suite in its own
virtualenv, and runs locally too (macOS, Linux or WSL):

```sh
scripts/ci/practice-suites.sh tdd dsa
```

## Pinning

All Actions and the Playwright image are pinned by SHA (digest); update the image tag whenever `@playwright/test`
changes, as they must match. Node and pnpm are set up by one composite action,
[`.github/actions/setup-node`](../.github/actions/setup-node/action.yml), from the versions in `.nvmrc` and
`package.json`.

## Coverage

The **coverage badge** comes from [Codecov](https://codecov.io/gh/adrianeyre/learn) and shows Vitest line coverage of
the logic layer (`src/lib`, `src/remark`); components and pages are covered end to end by Playwright. The upload needs
a `CODECOV_TOKEN` repository secret (from Codecov's settings for the repository); without it the upload fails, but
that never fails the run.
