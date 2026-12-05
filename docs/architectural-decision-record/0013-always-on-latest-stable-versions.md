---
status: accepted
date: 2026-12-02
---

# Always on latest stable versions

The project runs on the latest stable releases of everything: Node.js on the latest **LTS** line (26.x at the time of writing, moving to each new LTS when it is declared), pnpm pinned via the `packageManager` field, every npm package at its latest stable (non pre-release) version, and every GitHub Action at its latest release. Staying current is cheaper than periodic big-bang upgrades and keeps security fixes flowing; to stop "latest" becoming a supply-chain risk, we pin exact versions and add guard rails rather than float.

## Rules

- Node version lives in `.nvmrc` (read by CI via `actions/setup-node`) and `engines`; pnpm version in `packageManager`.
- Exact versions in the lockfile; no `alpha`/`beta`/`rc` releases.
- pnpm `minimumReleaseAge` of **3 days**: a freshly published version is not installed until it has been public for three days, giving the ecosystem time to catch compromised releases.
- GitHub Actions are pinned to a full commit SHA with the version in a trailing comment (e.g. `actions/checkout@<sha> # v7.0.1`), because tags are mutable.
- **Dependabot** raises weekly, grouped PRs for npm and GitHub Actions; CI must pass before merging.
- At scaffold time `pnpm outdated` must report nothing.

## Considered Options

- **Major-tag Action references (`@v7`)**: simpler, but a moved or hijacked tag silently changes what runs in CI.
- **Renovate**: more configurable, but needs a GitHub App install; Dependabot is built in and sufficient.
- **No minimum release age**: freshest possible, but exposes the build to malicious versions in the hours before they are yanked.
