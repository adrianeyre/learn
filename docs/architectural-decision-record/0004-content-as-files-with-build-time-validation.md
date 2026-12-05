---
status: accepted
date: 2026-12-02
---

# Content as files in the repo with build-time validation

Courses, Lessons and Cheatsheets are authored as MDX, and Question Pools as structured data files, all in the repository; there is no CMS. Every file is validated against a schema (Astro content collections / Zod) at build time, and the build fails on content errors: missing Last Verified, a Question Pool under 8 Questions, a Question without 3–4 Options and exactly one correct, a Lesson without a Challenge or Key Points, a code block without a caption, a Scene without a static fallback and per-Step descriptions, a Cloud Lesson without a Cost Callout or Clean-up Step. Content changes therefore get code review, version history and CI for free, at the cost of authors needing to use git.

## Considered Options

- **Headless CMS**: friendlier for non-developers, but adds a service, cost and a second source of truth; authors are developers.

## Consequences

- Learning Preference explanations and Challenge configurations are content files too, validated the same way.
