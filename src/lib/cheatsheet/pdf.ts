/**
 * Helpers for Cheatsheet PDFs (PRD §5.8, ADR 0009): A4, at most 2 pages,
 * tagged, with an outline, `en-GB` and a footer with the site, licence and
 * Last Verified date. Pure functions, so they are unit tested; the build
 * step that prints the PDFs is `src/integrations/cheatsheet-pdf.ts`.
 */

export const MAX_CHEATSHEET_PAGES = 2;

/** Pages in a PDF, counted from its page objects (`/Type /Page`, not `/Pages`). */
export function countPdfPages(pdf: Uint8Array): number {
  const text = new TextDecoder('latin1').decode(pdf);
  return [...text.matchAll(/\/Type\s*\/Page(?![A-Za-z])/g)].length;
}

export interface PdfFeatures {
  /** Has a structure tree, i.e. is a tagged PDF. */
  tagged: boolean;
  /** Has a document outline (bookmarks). */
  outline: boolean;
  /** The document language, e.g. `en-GB`. */
  lang: string | null;
}

/** What accessibility features a PDF declares (checked in tests and before deploy). */
export function pdfFeatures(pdf: Uint8Array): PdfFeatures {
  const text = new TextDecoder('latin1').decode(pdf);
  const lang = /\/Lang\s*\(([^)]*)\)/.exec(text)?.[1] ?? null;
  return {
    tagged: /\/StructTreeRoot\b/.test(text) && /\/MarkInfo\s*<<[^>]*\/Marked\s+true/.test(text),
    outline: /\/Outlines\s+\d+\s+\d+\s+R/.test(text),
    lang,
  };
}

const escapeHtml = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/**
 * Chromium's PDF footer, repeated on every page. It must carry its own
 * styles: the page's stylesheet doesn't apply to it.
 */
export function footerTemplate({
  site,
  licence,
  lastVerified,
}: {
  site: string;
  licence: string;
  lastVerified: string;
}) {
  return [
    '<div style="width:100%;padding:0 12mm;font:7.5pt system-ui,-apple-system,\'Segoe UI\',Roboto,sans-serif;color:#4d4766;display:flex;justify-content:space-between;gap:4mm;">',
    `<span>${escapeHtml(site)} · ${escapeHtml(licence)} · Last verified ${escapeHtml(lastVerified)}</span>`,
    '<span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>',
    '</div>',
  ].join('');
}

export interface CheatsheetPdfResult {
  /** Path of the web page, e.g. `/courses/docker/cheatsheets/docker-cli-essentials/`. */
  page: string;
  pages: number;
  features: PdfFeatures;
}

/** Every rule a generated PDF breaks; the build fails on any of them (PRD §13.1). */
export function pdfProblems(result: CheatsheetPdfResult): string[] {
  const problems: string[] = [];
  if (result.pages > MAX_CHEATSHEET_PAGES) {
    problems.push(
      `${result.page}: the PDF is ${result.pages} pages; Cheatsheets must fit on ${MAX_CHEATSHEET_PAGES} A4 pages. Shorten it or split it into two Cheatsheets`,
    );
  }
  if (!result.features.tagged) problems.push(`${result.page}: the PDF is not tagged`);
  if (!result.features.outline) problems.push(`${result.page}: the PDF has no document outline`);
  if (result.features.lang !== 'en-GB') {
    problems.push(`${result.page}: the PDF language is ${result.features.lang ?? 'missing'}, not en-GB`);
  }
  return problems;
}

/** `/courses/docker/cheatsheets/x/` → `/courses/docker/cheatsheets/x.pdf` */
export function pdfPathFor(page: string): string {
  return `${page.replace(/\/$/, '')}.pdf`;
}
