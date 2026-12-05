# 17. Lessons are shown as pages, with a Lesson menu and sticky bars

Date: 2026-12-03

## Status

Accepted. Updates [ADR 0015](0015-terminal-labs-and-3d-clips.md): the Overview is now the Lesson's first page rather
than always shown above the Steps. Builds on [ADR 0006](0006-steps-advanced-by-buttons-not-scroll.md).

## Context

The site owner found Lessons "too busy": one long page carried a "Helpful to read first" notice, related Cheatsheets at
the top and bottom, a Read whole Lesson row and its auto-read switch, the Overview, every Step's navigation, Key
Points, every Challenge one after another, the Lesson Quiz and a Notes box. Nothing could be removed, only arranged
better.

## Decision

- **A Lesson is a run of pages**, moved through by Back/Next and the arrow keys as Steps were (ADR 0006): "About this
  Lesson" (the Overview and its clip) is page 1, then each Step, then a **Practise** page holding the Challenges and the
  Lesson Quiz. The bar shows "Page 2 of 6", a progress strip and what comes next. Key Points appear with the last Step. Each new page starts from the top of the window.
  Without JavaScript every page is shown, in the same order.
- The page ids `overview` and `practise` are reserved; the build rejects a Step that uses either. Deep links work for
  any page (`#step-<id>`) or for anything inside a page (e.g. `#lesson-quiz-title`), which opens its page first.
- **Challenges are shown one at a time** on the Practise page, chosen from a picker of toggle buttons that marks the
  solved ones. All of them stay mounted, so their state survives switching.
- **A Lesson menu** down the left lists the pages (numbered as in the bar and marked `aria-current`), "Helpful to read
  first", and every Cheatsheet in the Course (this Lesson's related ones first) with a PDF download. On wide screens it
  stays in place while the Lesson scrolls, can be minimised to a slim rail and resized by dragging its edge or with the
  arrow keys on its separator (272–480 px); both are remembered in this browser. On narrow screens it folds into a
  "Lesson menu" disclosure above the Lesson.
- **The Back/Next bar and the footer are sticky** at the bottom of the window on Lesson pages, and the header at the
  top on wide screens. Their heights are measured into CSS variables and used as `scroll-padding`, so they never cover
  the focused element (WCAG 2.4.11). On phones the footer scrolls with the page and only the bar stays.
- **The bar holds the Lesson's tools**: "Take notes" at the far left opens Notes in a non-modal window that can be
  dragged by its title bar or moved with the arrow keys on its ✥ handle, closes on Escape and returns focus; "Read
  aloud" at the far right reads the Lesson page by page and becomes "Stop reading" while anything is being read.
  Auto-read on arrival is switched in Settings only. Elsewhere on the site a floating "Stop reading" button appears
  while reading.

## Consequences

- A Lesson now shows one page of content at a time, so the scroll length drops by most of its height, and every piece
  of information is still one click (or one arrow key) away.
- Learning Preference emphasis moved with its controls: Reading & Writing fills the "Take notes" button (the related
  Cheatsheets are now always in the menu, first); Listening fills "Read aloud".
- Sticky bars take some of the window's height; on short or narrow windows the bar wraps and its buttons shrink to
  icons with visually hidden names.
