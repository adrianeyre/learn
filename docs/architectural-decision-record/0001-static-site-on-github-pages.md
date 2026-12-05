---
status: accepted
date: 2026-12-02
---

# Static site on GitHub Pages with no backend

The site is a fully static build hosted on GitHub Pages at the custom domain `learn.adrianeyre.co.uk`, deployed by GitHub Actions from `main` of https://github.com/adrianeyre/learn. There is no server, database or API. We chose this for zero hosting cost, minimal operations and no personal data to protect; the price is that anything needing shared state (accounts, cross-device Progress, leaderboards, analytics dashboards) is ruled out unless a third-party service is added later.

## Consequences

- Progress must live in the browser ([ADR 0003](0003-progress-stored-in-browser-only.md)).
- Leaderboards and accounts are out of scope.
- The custom domain serves the site from `/`, so renaming the repository (from its working name to `learn`) does not change any URL or require a base-path change.
- GitHub Pages has no PR preview deployments; PRs are validated by CI only.
