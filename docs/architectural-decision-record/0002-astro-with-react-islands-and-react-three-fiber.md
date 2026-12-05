---
status: accepted
date: 2026-12-02
---

# TypeScript and React, built with Astro, 3D with React Three Fiber

All code is TypeScript and all UI components are React. Astro (static output) is the build and routing layer only: it pre-renders pages and content, and hydrates React islands for the interactive parts — Scenes (React Three Fiber / Three.js), Challenges, Quizzes, Read Aloud and Learning Preferences. Astro gives every Lesson its own pre-rendered URL, first-class MDX, and ships no JavaScript to pages that don't need it, which keeps Lesson text fast while the heavy 3D runtime loads only when a Scene is present.

## Considered Options

- **React Router 7 (framework mode) with pre-rendering**: React end to end with static HTML per route, but MDX and content-schema validation would need hand-wiring that Astro provides.
- **React + Vite SPA**: simpler mental model, but one big client bundle, weaker SEO, and client-side routing on GitHub Pages needs 404 hacks.
- **Next.js static export**: workable, but heavier than needed and its static export mode is a second-class path.
- **Plain Three.js**: no component model for Steps/Hotspots/Quiz UI; more hand-rolled code.

## Consequences

- `.astro` files are limited to page shells and layouts; anything a Learner interacts with is a React component.
- Versions follow [ADR 0013](0013-always-on-latest-stable-versions.md).
