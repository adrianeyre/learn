import type { ReadAloud } from './service';

/**
 * Highlights the sentence being read (PRD §7: sentence-level, not word-level)
 * with the CSS Custom Highlight API, so the page's DOM is never changed. The
 * colours are set on `::highlight(read-aloud)` in `global.css`, with a
 * forced-colours override. Browsers without the API simply show no highlight.
 */

export const HIGHLIGHT_NAME = 'read-aloud';

interface HighlightRegistry {
  set(name: string, highlight: unknown): void;
  delete(name: string): void;
}

type HighlightConstructor = new (...ranges: Range[]) => unknown;

function registry(): { highlights: HighlightRegistry; Highlight: HighlightConstructor } | null {
  if (typeof window === 'undefined') return null;
  const highlights = (globalThis.CSS as unknown as { highlights?: HighlightRegistry } | undefined)?.highlights;
  const Highlight = (globalThis as unknown as { Highlight?: HighlightConstructor }).Highlight;
  return highlights && Highlight ? { highlights, Highlight } : null;
}

export function highlightSupported(): boolean {
  return registry() !== null;
}

/** Keeps the highlight on the sentence being spoken, and clears it when reading stops. Returns an unsubscribe. */
export function followReading(reader: ReadAloud): () => void {
  const api = registry();
  if (!api) return () => {};
  let last: unknown = null;
  const update = () => {
    const sentence = reader.current();
    if (sentence === last) return;
    last = sentence;
    const ranges = sentence?.ranges ?? [];
    if (ranges.length === 0) api.highlights.delete(HIGHLIGHT_NAME);
    else api.highlights.set(HIGHLIGHT_NAME, new api.Highlight(...ranges));
  };
  update();
  return reader.subscribe(update);
}
