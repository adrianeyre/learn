/**
 * Build-time syntax highlighting for code that a React island shows (Quiz
 * Questions, Terminal Labs). Lesson and Cheatsheet code blocks are
 * highlighted by Astro's `<Code>` in `CodeBlock.astro` with the same themes.
 */
import { bundledLanguages, codeToTokens } from 'shiki';
import { parseRichText } from '../quiz/rich-text';
import { CODE_THEMES } from './themes';
import { codeKey } from './tokens';
import type { CodeHighlights, CodeLines } from './tokens';

/** A language Shiki knows, or plain text (e.g. `promql`, `mermaid`) so unknown names never fail the build. */
const knownLang = (lang: string) => (lang in bundledLanguages ? lang : 'text');

/** Tokenises one code block into lines of coloured runs for both themes. */
export async function highlightCode(code: string, lang: string): Promise<CodeLines> {
  const { tokens } = await codeToTokens(code, {
    lang: knownLang(lang) as keyof typeof bundledLanguages,
    themes: CODE_THEMES,
    defaultColor: false,
  });
  return tokens.map((line) =>
    line.map((token) => {
      const style = (token.htmlStyle ?? {}) as Record<string, string>;
      return { text: token.content, light: style['--shiki-light'] ?? '', dark: style['--shiki-dark'] ?? '' };
    }),
  );
}

/** Every string anywhere inside `value` that contains a fenced code block. */
function textsWithCode(value: unknown, found: string[] = []): string[] {
  if (typeof value === 'string') {
    if (value.includes('```')) found.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) textsWithCode(item, found);
  } else if (value && typeof value === 'object') {
    for (const item of Object.values(value)) textsWithCode(item, found);
  }
  return found;
}

/**
 * Highlights every fenced code block in the Rich Text found anywhere inside
 * `data` (a Question Pool, a Terminal Lab), ready to pass to the island.
 */
export async function highlightRichText(data: unknown): Promise<CodeHighlights> {
  const highlights: CodeHighlights = {};
  for (const text of textsWithCode(data)) {
    for (const block of parseRichText(text)) {
      if (block.type !== 'code') continue;
      const key = codeKey(block.lang, block.code);
      highlights[key] ??= await highlightCode(block.code, block.lang);
    }
  }
  return highlights;
}
