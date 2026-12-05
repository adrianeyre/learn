---
status: accepted
date: 2026-12-02
---

# Scenes built in code, GLB models as the exception

Scenes are composed in React Three Fiber from primitives (boxes, spheres, lines, text) and animated in code, rather than modelled in Blender. Explanatory diagrams-in-3D need to be easy to restyle, animate per Step and highlight per Hotspot, and code-built geometry is tiny to download. GLB models are allowed only where realism genuinely aids understanding, capped at roughly 2 MB each.

## Consequences

- Each Scene must provide a static fallback image and text description for non-WebGL browsers; the same images are reused in Cheatsheets ([ADR 0009](0009-cheatsheet-pdfs-generated-at-build-time.md)).
- Challenges are built from three reusable, configurable types (drag-to-place, connect, put-in-order) on top of Scenes, each with built-in keyboard and non-dragging alternatives ([ADR 0012](0012-wcag-2-2-aa-is-release-blocking.md)).
- Hotspots are mirrored as focusable HTML buttons over the canvas.
- At most one WebGL canvas is active per page, and Scenes lazy-load when scrolled into view.
- Every Scene shares one "studio" look from `primitives.tsx` and `SceneCanvas.tsx`: bevelled blocks, a procedural
  environment map (no download), soft shadows on a floor that fades into the backdrop, neutral tone mapping and a
  supersampled pixel ratio. Change the look there, not per Scene.
