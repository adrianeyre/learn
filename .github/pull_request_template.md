## What this changes

<!-- What and why. Link issues with "Closes #123". -->

## How it was tested

- [ ] `pnpm lint`, `pnpm check` and `pnpm test` pass
- [ ] `pnpm build` passes (content validation included)
- [ ] `pnpm test:e2e` passes (includes axe on every page)

## Accessibility (WCAG 2.2 AA — [ADR 0012](https://github.com/adrianeyre/learn/blob/main/docs/architectural-decision-record/0012-wcag-2-2-aa-is-release-blocking.md))

Tick each that you checked, or write "n/a" with a reason.

- [ ] Everything new works with the keyboard alone, with a visible focus indicator
- [ ] Interactive elements have accessible names; state changes are announced (live region or focus)
- [ ] Nothing is conveyed by colour alone; text and UI contrast checked in light and dark themes
- [ ] Works at 320 px width and 400% zoom with no horizontal scrolling
- [ ] Honours `prefers-reduced-motion`; nothing flashes more than 3 times per second
- [ ] Pointer targets are at least 24×24 px; anything draggable has a non-dragging alternative
- [ ] Usable in forced-colours (Windows high-contrast) mode
- [ ] New Scenes have per-Step descriptions; new code blocks have captions
- [ ] Tried with a screen reader (VoiceOver or NVDA) if the change adds or alters an interaction
- [ ] Releasing a Course, or changing how pages, Scenes, Challenges, the Quiz, Read Aloud or Cheatsheets work: the
      [manual accessibility checklist](../docs/accessibility-checklist.md) is done and its record is pasted below

## Content (if this adds or changes Course content)

- [ ] Plain English, aiming for a reading age of about 12
- [ ] Last Verified date (and tool versions where there are commands or code) updated
