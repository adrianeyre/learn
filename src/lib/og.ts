/**
 * Builds a 1200×630 Open Graph card as SVG (PRD §12); the endpoint converts it
 * to PNG at build time. Pure so it can be unit tested.
 */

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

/** The lowest baseline a summary line may sit on, clear of the Topic Tag pills below it. */
const SUMMARY_LAST_BASELINE = 500;

/** Greedy word wrap by approximate character width. */
export function wrap(text: string, maxChars: number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1]!.replace(/[\s,.;:]*$/, '')}…`;
    return kept;
  }
  return lines;
}

/** The cube mark from src/brand/icon.svg, without its tile, drawn at 5× on the right of the card. */
const MARK = `<g transform="translate(830 120) scale(5.4)">
    <polygon points="32,52.5 14,42.5 14,23 32,33" fill="#e6e0ff"/>
    <polygon points="32,52.5 50,42.5 50,23 32,33" fill="#b6a6ff"/>
    <polygon points="32,13 50,23 32,33 14,23" fill="#ffffff"/>
    <polygon points="18.5,29.5 22.6,31.8 22.6,39.6 27.9,42.5 27.9,46.1 18.5,40.9" fill="#5b3fd6"/>
    <circle cx="51" cy="12.5" r="5.5" fill="#ffc93c"/>
  </g>`;

export function ogSvg({
  eyebrow,
  title,
  summary,
  tags = [],
  host = 'learn.adrianeyre.co.uk',
}: {
  eyebrow: string;
  title: string;
  summary: string;
  tags?: readonly string[];
  /** The site's domain, printed in the corner so the card says where the link goes. */
  host?: string;
}): string {
  // The text stays left of the mark: titles wrap at about 760px, summaries at about 700px.
  const titleLines = wrap(title, 18, 2);
  const titleY = 252;
  const summaryY = titleY + titleLines.length * 88 + 18;
  // The summary stops above the Topic Tag pills (top at y=520), so a two-line title leaves room for two lines.
  const summaryLines = wrap(summary, 42, Math.min(3, Math.floor((SUMMARY_LAST_BASELINE - summaryY) / 42) + 1));
  let tagX = 80;
  const tagEls = tags.slice(0, 4).map((tag) => {
    const width = 36 + tag.length * 16;
    const el = `<rect x="${tagX}" y="520" width="${width}" height="50" rx="25" fill="#ffffff" fill-opacity="0.14" stroke="#ffffff" stroke-opacity="0.35"/><text x="${tagX + width / 2}" y="553" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="#ffffff">${escapeXml(tag)}</text>`;
    tagX += width + 16;
    return el;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2a1880"/>
      <stop offset="1" stop-color="#120c2e"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.78" cy="0.42" r="0.5">
      <stop offset="0" stop-color="#7a5cff" stop-opacity="0.75"/>
      <stop offset="1" stop-color="#7a5cff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="0" y="0" width="1200" height="8" fill="#ffc93c"/>
  ${MARK}
  <text x="80" y="118" font-family="sans-serif" font-size="40" font-weight="800" fill="#ffffff">Learn</text>
  <text x="80" y="166" font-family="sans-serif" font-size="28" font-weight="700" letter-spacing="3" fill="#ffc93c">${escapeXml(eyebrow.toUpperCase())}</text>
  ${titleLines.map((l, i) => `<text x="80" y="${titleY + i * 88}" font-family="sans-serif" font-size="80" font-weight="800" fill="#ffffff">${escapeXml(l)}</text>`).join('\n  ')}
  ${summaryLines.map((l, i) => `<text x="80" y="${summaryY + i * 42}" font-family="sans-serif" font-size="32" fill="#ddd6ff">${escapeXml(l)}</text>`).join('\n  ')}
  ${tagEls.join('\n  ')}
  <text x="1120" y="580" text-anchor="end" font-family="sans-serif" font-size="26" font-weight="600" fill="#ddd6ff">${escapeXml(host)}</text>
</svg>`;
}
