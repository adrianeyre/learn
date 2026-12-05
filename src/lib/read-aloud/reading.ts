import { sentenceSpans } from './service';
import type { Sentence } from './service';

/**
 * Turns a block of the page into sentences to speak (PRD §7), remembering
 * which text on screen each sentence came from so it can be highlighted.
 *
 * - Code blocks are never read verbatim: a captioned block is announced as
 *   "Code example: <caption>" (ADR 0010), and any other `<pre>` as "Code example".
 * - Inline code is read, but spelt out to minimise mispronunciation:
 *   `compose.yaml` → "compose dot yaml", `--rm` → "dash dash rm".
 * - Any element can set `data-say="…"` to say something else instead of its
 *   text, e.g. `<abbr data-say="cube control">kubectl</abbr>`.
 * - Read Aloud controls, `data-read-aloud="skip"`, `aria-hidden` decorations
 *   and hidden or collapsed content are left out.
 */

/** A run of spoken text, and the page node it came from. */
interface Piece {
  text: string;
  /** Text node read exactly, so sentence boundaries map to offsets within it. */
  textNode?: Text;
  /** Element read as a whole (inline code, `data-say`, a code block): highlighted entirely. */
  element?: Element;
}

const BLOCKS = new Set([
  'ADDRESS',
  'ARTICLE',
  'ASIDE',
  'BLOCKQUOTE',
  'DD',
  'DETAILS',
  'DIV',
  'DT',
  'FIELDSET',
  'FIGCAPTION',
  'FIGURE',
  'FOOTER',
  'FORM',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'HEADER',
  'LABEL',
  'LEGEND',
  'LI',
  'P',
  'SECTION',
  'SUMMARY',
  'TD',
  'TH',
  'TR',
]);

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'NOSCRIPT', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'SVG']);

const SYMBOLS: Record<string, string> = {
  '.': ' dot ',
  '/': ' slash ',
  '\\': ' backslash ',
  _: ' underscore ',
  '-': ' dash ',
  '=': ' equals ',
  ':': ' colon ',
  '@': ' at ',
  '~': ' tilde ',
  '|': ' pipe ',
  '>': ' greater than ',
  '<': ' less than ',
  '*': ' star ',
  '#': ' hash ',
  $: ' dollar ',
  '&': ' and ',
  '+': ' plus ',
};

/**
 * How to say a piece of inline code. Words are kept; symbols that a voice
 * would skip or mangle are spelt out, and nothing in it can end a sentence.
 */
export function speakableCode(code: string): string {
  // A hyphen inside a word (`hello-world`) is read naturally as a pause.
  const spelt = code.replace(/[./\\_=:@~|<>*#$&+]|(?<![A-Za-z0-9])-|-(?![A-Za-z0-9])/g, (c) => SYMBOLS[c] ?? c);
  return spelt.replace(/\s+/g, ' ').trim();
}

function isSkipped(element: Element): boolean {
  if (SKIP_TAGS.has(element.tagName.toUpperCase())) return true;
  if (element.getAttribute('data-read-aloud') === 'skip') return true;
  if (element.getAttribute('aria-hidden') === 'true') return true;
  if (element.hasAttribute('hidden')) return true;
  if (element.tagName === 'ASTRO-ISLAND' && /ReadAloud/.test(element.getAttribute('component-url') ?? '')) return true;
  return false;
}

/** Collects the spoken pieces of an element, in reading order. */
function collect(root: Element): Piece[] {
  const pieces: Piece[] = [];
  /** Ends the current block: adds a full stop if it didn't end a sentence, so blocks don't run together. */
  const breakBlock = () => {
    const text = pieces.map((p) => p.text).join('');
    const trimmed = text.trimEnd();
    if (trimmed === '') return;
    if (!/[.!?:…]["'”’)\]]*$/.test(trimmed)) pieces.push({ text: '.' });
    pieces.push({ text: ' ' });
  };

  const walk = (node: Node) => {
    if (node.nodeType === 3) {
      const text = (node as Text).data;
      if (text) pieces.push({ text, textNode: node as Text });
      return;
    }
    if (node.nodeType !== 1) return;
    const element = node as Element;
    // The root is read even while hidden, e.g. the next Step that the Lesson bar's "Read aloud" is about to show.
    if (element !== root && isSkipped(element)) return;
    const tag = element.tagName.toUpperCase();

    const say = element.getAttribute('data-say');
    if (say !== null) {
      pieces.push({ text: ` ${say} `, element });
      return;
    }
    if (tag === 'FIGURE' && element.classList.contains('code-block')) {
      breakBlock();
      const caption = element.querySelector('.code-block__label')?.textContent?.trim();
      pieces.push({ text: caption ? `Code example: ${caption}` : 'Code example', element });
      breakBlock();
      return;
    }
    if (tag === 'PRE') {
      breakBlock();
      pieces.push({ text: 'Code example', element });
      breakBlock();
      return;
    }
    if (tag === 'CODE') {
      pieces.push({ text: ` ${speakableCode(element.textContent ?? '')} `, element });
      return;
    }
    if (tag === 'BR') {
      pieces.push({ text: ' ' });
      return;
    }
    const block = BLOCKS.has(tag);
    if (block) breakBlock();
    if (tag === 'DETAILS' && !(element as HTMLDetailsElement).open) {
      // A collapsed block: read only its summary.
      const summary = element.querySelector(':scope > summary');
      if (summary) walk(summary);
    } else {
      element.childNodes.forEach(walk);
    }
    if (block) breakBlock();
  };

  walk(root);
  return pieces;
}

/** Splits an element's text into sentences, each with the page ranges it covers. */
export function readingFor(root: Element): Sentence[] {
  const pieces = collect(root);
  const doc = root.ownerDocument;
  let full = '';
  const placed = pieces.map((piece) => {
    const start = full.length;
    full += piece.text;
    return { piece, start, end: full.length };
  });

  return sentenceSpans(full).map(([from, to]) => {
    const ranges: Range[] = [];
    const seen = new Set<Element>();
    for (const { piece, start, end } of placed) {
      if (end <= from || start >= to) continue;
      if (piece.textNode) {
        const s = Math.max(from, start) - start;
        const e = Math.min(to, end) - start;
        if (piece.textNode.data.slice(s, e).trim() === '') continue;
        const range = doc.createRange();
        range.setStart(piece.textNode, s);
        range.setEnd(piece.textNode, e);
        ranges.push(range);
      } else if (piece.element && !seen.has(piece.element)) {
        seen.add(piece.element);
        const range = doc.createRange();
        range.selectNodeContents(piece.element);
        ranges.push(range);
      }
    }
    return {
      text: full
        .slice(from, to)
        .replace(/\s+/g, ' ')
        .replace(/\s+([.,!?:;])/g, '$1'),
      ranges,
    };
  });
}

/** The plain text that would be read for an element. */
export function textForReading(element: Element): string {
  return readingFor(element)
    .map((s) => s.text)
    .join(' ');
}
