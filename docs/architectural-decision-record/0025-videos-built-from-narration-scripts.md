# 25. Videos are built from narration scripts

Date: 2026-12-27

## Status

Accepted. Reuses the voices of [ADR 0016](0016-read-aloud-speaks-in-piper-neural-voices.md). How videos appear on the
site is [ADR 0026](0026-click-to-load-youtube-videos.md).

## Context

Some people would rather watch a Lesson than read it. With over 500 Lessons that keep changing, recording by hand would
never keep up, and a video made by hand can't be reviewed in a pull request or made again after a fix.

## Decision

- **A video is made from a committed narration script**, `src/content/videos/<course>/<lesson>.yaml`, by one command,
  `pnpm video <course>[/<lesson>]`. The script is also the video's subtitles and its transcript, so they can't disagree.
  The build checks each script against its Lesson. [Videos](../videos.md) has the format and every step.
- **Playwright takes pictures of the built site on the video's own clock**, not in real time. Each sentence is spoken
  first, so its length is known; each picture is then given exactly the time it needs, and ffmpeg joins them. Sound and
  picture stay in step on any computer, and text is sharp.
- **Terminal Labs are typed for real** into the practice terminal, a character at a time, with Enter pressed as the
  narrator finishes describing the command. The render fails if the terminal doesn't accept a command.
- **The narrator is Piper's `en_GB-cori-medium`**, run on this computer with the packages Read Aloud already uses, and
  pinned by revision, size and SHA-256 in `piper-models.ts`. Its recordings are **CC BY 4.0, which requires
  attribution**: the credit is in `src/lib/video/settings.ts`, and goes on every video's closing card, in its YouTube
  description and on the Licences page.
- **Spoken sentences are kept** in `video-output/.cache/`, as Piper never says one the same way twice.
- **Pronunciation is changed by respelling** a term, for every video (`_pronunciation.yaml`) or for one. Subtitles keep
  the real term.
- **Nothing rendered is committed**: `video-output/` is git-ignored. Only thumbnails of published videos are.
- **The site owner approves each video**, by adding `approved: <date>` to its script. The pilot is Git › Branches, and
  the command refuses to render any other until it's approved.

## Considered options

- **Playwright's own video recording**: real time, so a slow computer makes a slow video that drifts from its
  narration, at a low quality that blurs small text.
- **Read Aloud's default voice**, `en_GB-northern_english_male-medium`: CC BY-SA 4.0. Whether share-alike would reach
  the videos is unclear, so a CC BY voice is simpler.
- **A cloud voice or video service**: costs money, needs an account, and can change or disappear.
- **Rendering in CI**: slow, and every video needs a person to watch it anyway.

## Consequences

- Rendering needs ffmpeg (with ffprobe), which nothing else here does. It isn't needed to build or test the site.
- A changed Lesson can leave its video behind. Editing a published script changes the transcript at once, so render and
  upload again in the same change.
- YouTube doesn't let a video's file be replaced: a new version has a new id.
- 3D clips aren't shown in videos.
