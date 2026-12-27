import { speakableCode } from '../read-aloud/speakable-code.ts';

/**
 * Turns a script's narration into what the voice says and what the subtitles show (ADR 0025). Everything here is
 * plain data, so it is unit-tested; the voice and the recorder in `scripts/video/` do the rest.
 */

/** Splits narration into sentences. Each is spoken on its own, so its subtitles are timed exactly. */
export function sentences(text: string): string[] {
  const segmenter = new Intl.Segmenter('en-GB', { granularity: 'sentence' });
  return [...segmenter.segment(text.replace(/\s+/g, ' ').trim())].map((s) => s.segment.trim()).filter(Boolean);
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Swaps each term for how it is said. Terms match as whole words and exactly as written, capitals included, so `HEAD`
 * can be changed without touching "head"; longer terms win, so `git log` can differ from `git`.
 */
export function pronounce(text: string, pronunciation: Readonly<Record<string, string>>): string {
  const terms = Object.keys(pronunciation).sort((a, b) => b.length - a.length);
  if (terms.length === 0) return text;
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(?:${terms.map(escapeRegExp).join('|')})(?![\\p{L}\\p{N}])`, 'gu');
  return text.replace(pattern, (term) => pronunciation[term] ?? term);
}

/** Paths, options, variables and other symbols; or numbers with two dots or more, such as an IP address. */
const CODE = /[/\\_=~|<>*#$&@]|^-[A-Za-z]|^\+\w|[A-Za-z]\.[A-Za-z]|^\d+(?:\.\d+){2,}$/;

/**
 * Spells out what's left that looks like code, as Read Aloud does: `$1` → "dollar 1". Scripts are written without any,
 * but the narrator also reads the 3D clips' captions. A short option is said letter by letter: `-nr` → "dash n r".
 */
export function spellCode(text: string): string {
  return text.replace(/[^\s“”"()]+/g, (word) => {
    const [, code = '', end = ''] = /^(.*?)([.,;:!?’']*)$/.exec(word) ?? [];
    if (!CODE.test(code)) return word;
    const option = /^-[A-Za-z]{1,3}$/.test(code);
    return speakableCode(option ? `-${[...code.slice(1)].join(' ')}` : code) + end;
  });
}

export interface Caption {
  /** Seconds from the start of the video. */
  start: number;
  end: number;
  text: string;
}

/** At most two lines of about this many characters, the usual limit for comfortable subtitles. */
const LINE = 42;
const LINES = 2;

function wrapLines(text: string): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= LINE) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** Subtitles for one spoken sentence, sharing its time between them by length when it needs more than one. */
export function captionsFor(sentence: string, start: number, end: number): Caption[] {
  const lines = wrapLines(sentence);
  const parts: string[] = [];
  for (let i = 0; i < lines.length; i += LINES) parts.push(lines.slice(i, i + LINES).join('\n'));
  const total = parts.reduce((sum, p) => sum + p.length, 0);
  let at = start;
  return parts.map((text, i) => {
    const from = at;
    at = i === parts.length - 1 ? end : at + ((end - start) * text.length) / total;
    return { start: from, end: at, text };
  });
}

const two = (n: number) => String(n).padStart(2, '0');

function srtTime(seconds: number): string {
  const ms = Math.round(seconds * 1000);
  const s = Math.floor(ms / 1000);
  return `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)},${String(ms % 1000).padStart(3, '0')}`;
}

/** A SubRip (.srt) file. */
export const toSrt = (captions: readonly Caption[]): string =>
  captions.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`).join('\n');

export interface Chapter {
  start: number;
  title: string;
}

const clock = (seconds: number) => {
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  return h > 0 ? `${h}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : `${Math.floor(s / 60)}:${two(s % 60)}`;
};

/** YouTube shows no chapters at all if one is shorter than this, or if the first isn't at 0:00. */
const SHORTEST_CHAPTER = 10;

/** Merges chapters that are too short for YouTube into the one before. */
export function longEnoughChapters(chapters: readonly Chapter[], length: number): Chapter[] {
  const kept: Chapter[] = [];
  chapters.forEach((chapter, i) => {
    const end = chapters[i + 1]?.start ?? length;
    const previous = kept.at(-1);
    const fits = end - chapter.start >= SHORTEST_CHAPTER && chapter.start - (previous?.start ?? 0) >= SHORTEST_CHAPTER;
    if (!previous || fits) kept.push(chapter);
  });
  return kept;
}

/** The text to paste into YouTube's description box: what it is, its chapters and the credits. */
export function describeVideo({
  summary,
  url,
  chapters,
  length,
  credits,
}: {
  summary: string;
  url: string;
  chapters: readonly Chapter[];
  /** The video's length in seconds. */
  length: number;
  credits: readonly string[];
}): string {
  const list = longEnoughChapters(chapters, length)
    .map((c) => `${clock(c.start)} ${c.title}`)
    .join('\n');
  return `${summary}\n\nLearn it hands-on, free: ${url}\n\nChapters\n${list}\n\nCredits\n${credits.join('\n')}\n`;
}
