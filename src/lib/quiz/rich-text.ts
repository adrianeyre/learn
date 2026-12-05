/**
 * Question prompts and Options may contain `inline code` and short fenced
 * code blocks (PRD §5.7). This turns that small subset of Markdown into data
 * that components render as React elements — never as an HTML string.
 */

export type Inline = { type: 'text'; text: string } | { type: 'code'; text: string };

export type Block = { type: 'paragraph'; content: Inline[] } | { type: 'code'; lang: string; code: string };

/** Splits a line of text on backticks into text and inline code. */
export function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  const pattern = /`([^`]+)`/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) parts.push({ type: 'text', text: text.slice(last, match.index) });
    parts.push({ type: 'code', text: match[1]! });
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

/** Plain text for reading aloud or for an accessible name: code blocks become "Code example". */
export function plainText(source: string): string {
  return parseRichText(source)
    .map((b) => (b.type === 'code' ? `Code example: ${b.code}` : b.content.map((c) => c.text).join('')))
    .join(' ');
}
