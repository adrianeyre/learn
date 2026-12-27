/**
 * A Course's `overview` (PRD §5.1), split into paragraphs for the Course page. Paragraphs are separated by blank
 * lines; inside one, `inline code`, **bold** and [links](https://…) are the only formatting.
 */

export type OverviewPart = { text: string; code?: true; strong?: true; href?: string };

const LINK_OR_BOLD = /\[([^\]]+)\]\((https:\/\/[^)\s]+|\/[^)\s]*)\)|\*\*(?!\s)([^*]+)(?<!\s)\*\*/g;

function formattingIn(text: string): OverviewPart[] {
  const parts: OverviewPart[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK_OR_BOLD)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index) });
    parts.push(match[3] ? { text: match[3], strong: true } : { text: match[1]!, href: match[2]! });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

export function overviewParagraphs(overview: string | undefined): OverviewPart[][] {
  return (overview ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .map((p) =>
      p
        .split('`')
        .flatMap((text, i): OverviewPart[] => (i % 2 === 1 ? [{ text, code: true }] : formattingIn(text)))
        .filter((part) => part.text !== ''),
    );
}
