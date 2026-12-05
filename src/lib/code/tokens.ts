/**
 * Coloured code for React islands (Quiz Questions, Terminal Labs). Their code
 * is tokenised at build time (`highlight.ts`) and handed to the island as
 * data, so no highlighter ships to the browser. This file has no Shiki
 * import, so islands can use it.
 */

/** One run of text in a single colour: `light` and `dark` are the colours for each theme. */
export interface CodeToken {
  text: string;
  light: string;
  dark: string;
}

/** Tokens for one code block, a line at a time. */
export type CodeLines = CodeToken[][];

/** Highlighted code blocks, keyed by `codeKey(lang, code)`. */
export type CodeHighlights = Record<string, CodeLines>;

export const codeKey = (lang: string, code: string) => `${lang}\n${code}`;
