import pkg from '../../package.json' with { type: 'json' };

/**
 * The site's version: package.json's `version`, which semantic-release sets on every release from
 * `main` (`release.config.js`). The footer shows it as "Version: x.y.z" and opens the changelog.
 */
export const SITE_VERSION: string = pkg.version;

/** The footer control's text. */
export const versionLabel = (version: string = SITE_VERSION) => `Version: ${version}`;

/**
 * Gets CHANGELOG.md ready to show inside a page or dialog that already has its own title:
 * - drops the file's own `# Changelog` title, which the page or dialog already shows;
 * - moves every other heading down by `shift` levels (at most `h6`), so headings still go in order
 *   under the page's `h1` (shift 1) or the dialog's `h2` (shift 2), as WCAG 1.3.1 needs;
 * - leaves fenced code alone, since a `#` there is not a heading.
 *
 * Returns an empty string when there are no releases yet.
 */
export const prepareChangelog = (markdown: string, shift: number): string => {
  let inFence = false;
  const lines = markdown
    .replace(/\r\n/g, '\n')
    .replace(/^\s*#\s+Changelog\s*\n/i, '')
    .split('\n')
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return line;
      const heading = /^(#{1,6})(\s.*)$/.exec(line);
      if (!heading) return line;
      const level = Math.min(6, heading[1]!.length + shift);
      return `${'#'.repeat(level)}${heading[2]}`;
    });
  return lines.join('\n').trim();
};
