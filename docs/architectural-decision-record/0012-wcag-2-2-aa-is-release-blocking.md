---
status: accepted
date: 2026-12-02
---

# WCAG 2.2 Level AA is release-blocking for the whole site

Every page, component, Scene, Challenge, Quiz, Read Aloud control, Cheatsheet web page and PDF must conform to WCAG 2.2 Level AA before it ships; no feature may be released "temporarily inaccessible". A 3D, game-like site is exactly where accessibility tends to be traded away for spectacle, so we fix the constraint up front and design features around it: Steps advance by buttons rather than scroll ([ADR 0006](0006-steps-advanced-by-buttons-not-scroll.md)), Hotspots are mirrored as HTML buttons, Challenges have non-dragging and keyboard alternatives, and Scenes have static fallbacks and per-Step text descriptions.

## Consequences

- CI fails on any axe violation and runs keyboard-only E2E tests; a manual checklist (`docs/accessibility-checklist.md`) with screen readers, zoom/reflow, forced colours and reduced motion is run before each release.
- Chromium's tagged PDFs are not fully PDF/UA-conformant, so veraPDF runs as a warning and the HTML Cheatsheet is the conforming alternative linked beside every PDF; this is disclosed in the `/accessibility` statement.
- New interaction ideas (e.g. scroll-driven animation, timed Quizzes, drag-only puzzles) must come with a conforming alternative or not ship.
