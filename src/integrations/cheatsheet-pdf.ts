import type { AstroIntegration } from 'astro';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import type { AddressInfo } from 'node:net';
import { availableParallelism } from 'node:os';
import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { extname, join, normalize, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { countPdfPages, footerTemplate, pdfFeatures, pdfPathFor, pdfProblems } from '../lib/cheatsheet/pdf';
import type { CheatsheetPdfResult } from '../lib/cheatsheet/pdf';
import type { BrowserType } from '@playwright/test';

/**
 * Prints every Cheatsheet web page to a PDF at the end of `astro build`
 * (PRD §5.8, ADR 0009) with Playwright's Chromium: A4, light theme, the
 * print stylesheet's two columns, tagged, with an outline and `en-GB`, and a
 * footer with the site, licence and Last Verified date. The PDF is written
 * next to the page (`…/cheatsheets/<slug>.pdf`). The build fails if any PDF
 * is over 2 pages or isn't tagged.
 *
 * Needs Chromium: `pnpm exec playwright install chromium` (CI builds in the
 * Playwright container, which has it).
 */

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
};

/** How many Cheatsheets print at the same time. */
const PRINTERS = Math.max(1, Math.min(8, availableParallelism()));

/** Cheatsheet pages in the build, as site paths. */
async function cheatsheetPages(dist: string): Promise<string[]> {
  const courses = join(dist, 'courses');
  const pages: string[] = [];
  let entries: string[];
  try {
    entries = await readdir(courses);
  } catch {
    return [];
  }
  for (const course of entries) {
    let sheets: string[];
    try {
      sheets = await readdir(join(courses, course, 'cheatsheets'));
    } catch {
      continue;
    }
    for (const sheet of sheets) {
      const index = join(courses, course, 'cheatsheets', sheet, 'index.html');
      try {
        if ((await stat(index)).isFile()) pages.push(`/courses/${course}/cheatsheets/${sheet}/`);
      } catch {
        // not a page
      }
    }
  }
  return pages.sort();
}

/** Serves the built site so the pages load their CSS, fonts and images exactly as deployed. */
async function serve(dist: string): Promise<{ origin: string; close(): Promise<void> }> {
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
    let file = normalize(join(dist, path));
    if (!file.startsWith(dist + sep) && file !== dist) {
      res.writeHead(403).end();
      return;
    }
    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    origin: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(() => resolve())),
  };
}

export function cheatsheetPdf(): AstroIntegration {
  return {
    name: 'learn:cheatsheet-pdf',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const dist = fileURLToPath(dir).replace(/[\\/]$/, '');
        const pages = await cheatsheetPages(dist);
        if (pages.length === 0) return;

        let chromium: BrowserType;
        try {
          // Loaded with Node's require: the config's Vite module runner is closed by now.
          ({ chromium } = createRequire(import.meta.url)('@playwright/test') as { chromium: BrowserType });
        } catch (error) {
          throw new Error(`Cheatsheet PDFs need Playwright. Run \`pnpm install\`.\n${String(error)}`, { cause: error });
        }
        const server = await serve(dist);
        let browser;
        try {
          browser = await chromium.launch();
        } catch (error) {
          await server.close();
          throw new Error(
            `Cheatsheet PDFs need Chromium. Run \`pnpm exec playwright install chromium\`.\n${String(error)}`,
            { cause: error },
          );
        }

        const results: CheatsheetPdfResult[] = [];
        try {
          const context = await browser.newContext({ colorScheme: 'light', reducedMotion: 'reduce', locale: 'en-GB' });
          // The first-visit welcome screen is for people, not for the printer.
          await context.addInitScript(() => {
            try {
              localStorage.setItem(
                'learn:progress',
                JSON.stringify({ version: 2, preferences: { welcomeSeen: true } }),
              );
            } catch {
              // storage unavailable: the print stylesheet hides dialogs anyway
            }
          });
          // Several pages print at once (one per CPU, up to 8): printing is most of the build's time.
          const queue = pages.entries();
          const workers = Array.from({ length: Math.min(PRINTERS, pages.length) }, async () => {
            const page = await context.newPage();
            for (const [i, path] of queue) {
              await page.goto(`${server.origin}${path}`, { waitUntil: 'networkidle' });
              await page.emulateMedia({ media: 'print', colorScheme: 'light', reducedMotion: 'reduce' });
              await page.evaluate(() => document.fonts.ready);
              const lastVerified =
                (await page.locator('[data-cheatsheet]').getAttribute('data-last-verified')) ?? 'unknown';
              const pdf = await page.pdf({
                format: 'A4',
                printBackground: true,
                tagged: true,
                outline: true,
                displayHeaderFooter: true,
                headerTemplate: '<span></span>',
                footerTemplate: footerTemplate({
                  site: 'learn.adrianeyre.co.uk',
                  licence: 'CC BY-NC-SA 4.0',
                  lastVerified,
                }),
                margin: { top: '12mm', right: '12mm', bottom: '16mm', left: '12mm' },
              });
              const out = join(dist, pdfPathFor(path));
              await writeFile(out, pdf);
              const result = { page: path, pages: countPdfPages(pdf), features: pdfFeatures(pdf) };
              results[i] = result;
              logger.info(`${relative(dist, out)}: ${result.pages} page(s)`);
            }
            await page.close();
          });
          await Promise.all(workers);
        } finally {
          await browser.close();
          await server.close();
        }

        const problems = results.flatMap(pdfProblems);
        if (problems.length > 0) {
          throw new Error(
            `Cheatsheet PDFs broke ${problems.length} rule(s):\n${problems.map((p) => `  - ${p}`).join('\n')}`,
          );
        }
        logger.info(`Generated ${results.length} Cheatsheet PDF(s).`);
      },
    },
  };
}
