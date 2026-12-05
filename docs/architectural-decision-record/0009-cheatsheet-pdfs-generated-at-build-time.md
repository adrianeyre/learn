---
status: accepted
date: 2026-12-02
---

# Cheatsheet PDFs generated at build time from MDX

Cheatsheets are authored as MDX and rendered as normal web pages; during the build, Playwright's headless Chromium prints each page with a dedicated print stylesheet (A4, light theme, two-column, max 2 pages) to a tagged PDF (with outline and `en-GB` language) that is deployed alongside the site. One source drives both the accessible web version and the download, so the PDF can never drift from the content, and it reuses tooling we already run for E2E tests.

## Considered Options

- **Hand-designed PDFs committed to the repo**: nicer typography control, but binary files drift out of date and can't be reviewed in diffs.
- **Client-side generation (e.g. jsPDF)**: no build step, but poor typography, heavy bundle, and inconsistent output across browsers.

## Consequences

- The build requires a Chromium install in CI.
- The build fails if a Cheatsheet exceeds 2 pages or lacks Last Verified.
- The HTML page, not the PDF, is the WCAG-conforming version; veraPDF PDF/UA checks run as a warning ([ADR 0012](0012-wcag-2-2-aa-is-release-blocking.md)).
