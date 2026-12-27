import { piperModel } from '../read-aloud/piper-models.ts';

/** Settings and credits shared by the video build and the site (ADR 0025). */

/**
 * The narrator: Read Aloud's default voice, British male, pinned by revision, size and SHA-256 in `piper-models.ts`.
 * Its recordings are CC BY-SA 4.0, so every video must credit them: see `VOICE_CREDIT`, and ADR 0025 on share-alike.
 */
export const VIDEO_VOICE = piperModel('northern-english-male');

/** Shown on every video's closing card, in its YouTube description and on the Licences page. CC BY-SA 4.0 requires it. */
export const VOICE_CREDIT = {
  text: 'Narrated by a computer voice: Piper’s “Northern English male”, made from recordings in Google’s crowdsourced UK and Ireland English dialect dataset, © 2018, 2019 Google, Inc.',
  source: VIDEO_VOICE.dataset.url,
  licence: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
} as const;

/** The first video. No other is made until the site owner has approved it. */
export const PILOT = 'git/branches';

/** A page's thumbnail: `git/branches` (a Lesson) or `git` (a Course). */
export const thumbnailHref = (id: string) => `/videos/${id}.jpg`;

/** A script's `page` for the Lesson's Key Points, which have no page of their own: they're shown with the last Step. */
export const KEY_POINTS = 'key-points';
