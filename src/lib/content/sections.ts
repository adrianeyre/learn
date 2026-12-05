import type { Heading } from 'mdast';

interface TextLike {
  value?: unknown;
  children?: TextLike[];
}

function plain(node: TextLike): string {
  if (typeof node.value === 'string') return node.value;
  return (node.children ?? []).map(plain).join('');
}

/** The plain text of a heading, e.g. for a Cheatsheet section's title. */
export function headingText(heading: Heading): string {
  return plain(heading as TextLike)
    .replace(/\s+/g, ' ')
    .trim();
}

/** `Images & containers` → `images-containers`. */
export function sectionId(title: string): string {
  const slug = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'section';
}
