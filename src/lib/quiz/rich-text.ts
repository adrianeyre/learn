/**
 * Question prompts and Options may contain `inline code`, **bold** and short fenced
 * code blocks (PRD §5.7), and so may a Terminal Lab's text. This turns that small subset of Markdown into data
 * that components render as React elements — never as an HTML string.
 */

export type Inline =
  { type: 'text'; text: string } | { type: 'code'; text: string } | { type: 'strong'; content: Inline[] };

export type Block = { type: 'paragraph'; content: Inline[] } | { type: 'code'; lang: string; code: string };

/** Splits a line of text into text, inline code and bold, which may hold inline code. Asterisks inside code stay. */
export function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  const pattern = /`([^`]+)`|\*\*(?!\s)((?:`[^`]+`|[^`*])+)(?<!\s)\*\*/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) parts.push({ type: 'text', text: text.slice(last, match.index) });
    parts.push(
      match[1] === undefined ? { type: 'strong', content: parseInline(match[2]!) } : { type: 'code', text: match[1] },
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ type: 'text', text: text.slice(last) });
  return parts;
}

/** Splits text into paragraphs (blank-line separated) and fenced code blocks. */
export function parseRichText(source: string): Block[] {
  const blocks: Block[] = [];
  const lines = source.replace(/\r\n/g, '\n').trim().split('\n');
  let paragraph: string[] = [];
  const flush = () => {
    const text = paragraph.join(' ').trim();
    if (text) blocks.push({ type: 'paragraph', content: parseInline(text) });
    paragraph = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const fence = /^\s*```\s*([\w+-]*)/.exec(line);
    if (fence) {
      flush();
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i]!)) code.push(lines[i++]!);
      blocks.push({ type: 'code', lang: fence[1] || 'text', code: code.join('\n') });
    } else if (line.trim() === '') {
      flush();
    } else {
      paragraph.push(line.trim());
    }
  }
  flush();
  return blocks;
}

/** What a Learner sees of inline text, without its backticks and asterisks. */
export const inlineText = (parts: Inline[]): string =>
  parts.map((part) => (part.type === 'strong' ? inlineText(part.content) : part.text)).join('');

/** Plain text for reading aloud or for an accessible name: code blocks become "Code example". */
export function plainText(source: string): string {
  return parseRichText(source)
    .map((b) => (b.type === 'code' ? `Code example: ${b.code}` : inlineText(b.content)))
    .join(' ');
}
