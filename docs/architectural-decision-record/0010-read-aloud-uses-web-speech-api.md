---
status: accepted
date: 2026-12-02
---

# Read Aloud uses the browser's Web Speech API

> Amended by [ADR 0016](0016-read-aloud-speaks-in-piper-neural-voices.md): Read Aloud now speaks in Piper neural voices
> made on the device, and the Web Speech API described here is its fallback.

Read Aloud speaks on-screen text using the browser's built-in `speechSynthesis` (Web Speech API) rather than pre-recorded or cloud-generated audio files. It is free, works offline from the static site, needs no API keys, adds nothing to the download, and never drifts from the text because it reads whatever is on screen. We accept that voice quality varies by device (excellent on Apple platforms, more robotic on some Linux/Android setups) and that sentence-level highlighting is the most we can rely on, because word-boundary events are inconsistent across browsers.

## Considered Options

- **Pre-generated audio via a cloud TTS service at build time**: consistent, natural voices, but costs money, needs secrets in CI, must be regenerated on every text change and bloats the site. Kept as a possible later upgrade behind the same Read Aloud controls.

## Consequences

- Where `speechSynthesis` is unavailable, Read Aloud controls are not rendered.
- Code blocks are announced by caption ("Code example: …") instead of read verbatim, so every code block must have a caption ([ADR 0004](0004-content-as-files-with-build-time-validation.md)).
- Speech never starts before a user interaction (browser autoplay rules and WCAG 1.4.2).
- Learners choose one of six voices (British, American or Irish English, male or female; British male by default) rather than a device voice by name, so the choice carries across devices. The API doesn't say whether a voice is male or female, so each choice is matched by accent and by the known names of Apple, Microsoft, Google and Android voices (`src/lib/read-aloud/voices.ts`). Without an exact match the nearest voice is used, with its pitch nudged when it is the other gender, and Settings says so.
