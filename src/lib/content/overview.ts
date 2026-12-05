/**
 * A Course's `overview` (PRD §5.1), split into paragraphs for the Course page. Paragraphs are separated by blank
 * lines; inside one, `inline code` and [links](https://…) are the only formatting.
 */

export type OverviewPart = { text: string; code?: true; href?: string };

const LINK = /\[([^\]]+)\]\((https:\/\/[^)\s]+|\/[^)\s]*)\)/g;

function linksIn(text: string): OverviewPart[] {
  const parts: OverviewPart[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index) });
    parts.push({ text: match[1]!, href: match[2]! });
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
        .flatMap((text, i): OverviewPart[] => (i % 2 === 1 ? [{ text, code: true }] : linksIn(text)))
        .filter((part) => part.text !== ''),
    );
}
