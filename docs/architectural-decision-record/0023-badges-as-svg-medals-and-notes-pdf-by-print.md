---
status: accepted
date: 2026-12-04
---

# Badges drawn as SVG medals, and Notes exported to PDF by printing

Badges are drawn as 3D medals in inline SVG, built from each Badge's tier (metal), shape, hue and emblem or monogram,
with CSS for the tilt and for the greyscale, dulled look of Badges not earned yet. The Progress page's "Export as
PDF…" prints a notes-only copy of the page with the browser's own print window, where the Learner picks "Save as
PDF".

SVG medals are sharp at any size and pixel density, need no image files (one per Course would be over 50 and grow
with every Course), follow the Badge data, so a new Course gets its Badge with no design work, and can be greyscaled
with one CSS filter. The tilt uses CSS transforms and is turned off under reduced motion; the medals are decorative,
and every Badge's title and status are in text beside it.

Notes are kept only in the browser (ADR 0003), so their PDF must be made on the device. Printing needs no new
dependency, and Chromium's "Save as PDF" makes a tagged PDF with real text, as the Cheatsheet PDFs are (ADR 0009).

## Considered Options

- **Raster Badge images (PNG/WebP), or a WebGL scene per Badge**: images blur when scaled and need one file per
  Badge; WebGL (we already ship Three.js for Scenes) is far too heavy for 60 small medals on one page.
- **A client-side PDF library (jsPDF, pdf-lib)**: downloads the file in one click, but adds a dependency and makes
  untagged PDFs, which fails the accessibility bar ADR 0009 set for PDFs.
