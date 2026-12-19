# Continuous integration

[← Back to the README](../README.md)

[`ci.yml`](../.github/workflows/ci.yml) runs on every pull request and every push to `main`. Every check is its own job
and the long ones are sharded, so they run side by side: a pull request takes about ten minutes, and the run after a
merge into `main`, which goes on to Deploy and Release, about five:

| Job                              | What it does                                                                                  | Needs |
| -------------------------------- | --------------------------------------------------------------------------------------------- | ----- |
| Plan                             | Works out what this run needs to test ([`scripts/ci/plan.mjs`](../scripts/ci/plan.mjs))       | —     |
| Lint & types                     | ESLint, Prettier and TypeScript                                                               | —     |
| Unit tests + coverage            | Vitest with V8 coverage; the summary appears on the run page and the report goes to Codecov   | —     |
| Build                            | Content validation, the static build and the Cheatsheet PDFs, uploaded as the `dist` artifact | —     |
| E2E + axe (project n/N)          | Playwright, one job per shard of each project, in the official Playwright image               | Build |
| Lighthouse CI (1/5 … 5/5)        | Performance and SEO budgets, two pages per shard                                              | Build |
| Cheatsheet PDFs (veraPDF)        | PDF/UA check of the Cheatsheet PDFs; a warning only                                           | Build |
| Sample App, Kubernetes, Helm, …  | The Sample App's tests, image, manifests, charts, Kafka events and monitoring stack           | Plan  |
| Practice repos (Linux, macOS)    | Each Practice Repository's `test.sh`, a few suites side by side on each runner                | Plan  |
| Practice repo (… Linux + Docker) | The Practice Repositories that run their café in Docker, one runner each                      | Plan  |
| Git practice repo (Windows)      | The Git Course's Practice Repository in Git Bash on Windows                                   | Plan  |
| CI result                        | One status check that passes only if every job above passed (use it in branch rules)          | All   |

## What runs when

A pull request runs every E2E project: `courses`, the sweeps of every page (`axe`, `keyboard`, `forced`), the
Leadership checklist (`leadership`) and the rest of the site (`site`). Each is split into shards that take about the
same time (`E2E_SHARDS` in [`scripts/ci/plan.mjs`](../scripts/ci/plan.mjs)); update the counts when a project gets much
longer. After a merge, `main` doesn't repeat what its pull request checked: it runs lint, the unit tests (for the
coverage badge), the build (which Deploy publishes) and the `site` E2E project, but not the page sweeps or Lighthouse,
so it reaches Deploy and Release in about five minutes.

On both, the Sample App, Practice Repository and veraPDF jobs run only when the change touches their files (or CI
itself, on a pull request): on a pull request, the files it changes; on `main`, the files the push changed. So most runs
skip the slow, Docker- and macOS-heavy jobs they can't affect.

Practice Repository suites are packed into groups of about the same length by
[`scripts/ci/plan.mjs`](../scripts/ci/plan.mjs), which lists how long each one takes (with `macosSeconds` where a hosted
macOS runner is much slower); update it when a suite gets much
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
