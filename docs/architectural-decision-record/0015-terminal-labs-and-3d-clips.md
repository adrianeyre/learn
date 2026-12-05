# 15. Terminal Labs teach by doing; 3D Scenes become short clips

Date: 2026-12-03

## Status

Accepted. Changes how [ADR 0005](0005-code-built-scenes-with-glb-as-exception.md) and
[ADR 0006](0006-steps-advanced-by-buttons-not-scroll.md) Scenes are shown.

## Context

The site owner rated the Courses at about 10%. Lessons felt "too small and meaningless", the large interactive 3D Scene
at the top of every Lesson added little, the Lessons weren't interactive enough, and they "went straight into testing"
instead of teaching first. The owner's model for interactivity: a terminal that walks you through the Docker commands
step by step, where you type each command and see what a real terminal would print.

## Decision

- Every Lesson starts with an **Overview** of a few paragraphs, always shown above the Steps.
- Every Lesson has at least one **Terminal Lab**, configured in `src/content/labs/<course>/<lesson>.yaml` and placed
  inside a Step with `<TerminalLab id="…" />`. A Lab is a guided walkthrough, not a test: each Lab Step has a required
  `guide` explaining the command before the Learner types it, the exact command to type, the real output, and an
  explanation of it. The engine (`src/lib/terminal/lab.ts`) is a pure function, so every response is unit tested. No
  real shell runs anywhere: outputs are authored, which keeps the site static (ADR 0002) and safe, and lets Cloud
  Lessons be practised without paying.
- The full-width interactive Scene, its Layout toggle, Quiz snapshots and Cheatsheet Scene diagrams are removed. Scenes
  are now played as a short **"How it fits together" clip** under the Overview: each Scene state is one captioned shot,
  with Play/Pause, Back, Next and Replay. It doesn't autoplay under reduced motion and pauses off-screen (WCAG 2.2.2).
  A Lesson gets its clip when a Scene with the id `<course>-<lesson>` exists, so clips no longer depend on Step ids.
- Challenges and the Lesson Quiz always come after the Steps; the Hands-on preference no longer moves the Challenge to
  the top.

## Consequences

- Authoring a Lesson takes more work: Overview, Labs with faithful outputs, and fuller Steps. The build enforces the
  Overview, the Labs and their placement.
- Authored outputs can drift from real tools; `lastVerified.tools` records the versions they match.
- The `layout` preference is still stored in Progress (no migration needed) but no longer changes the page.
