import pkg from '../../package.json' with { type: 'json' };

/**
 * The site's version: package.json's `version`, which semantic-release sets on every release from
 * `main` (`release.config.js`). The footer shows it as "Version: x.y.z" and opens the changelog.
 */
export const SITE_VERSION: string = pkg.version;

/** The footer control's text. */
export const versionLabel = (version: string = SITE_VERSION) => `Version: ${version}`;

/** A release's heading: its version, linked or not ("1.0.0 (date)" or "[1.1.0](compare-url) (date)"). */
const RELEASE_HEADING = /^\[?v?\d+\.\d+\.\d+/;

/**
 * Gets CHANGELOG.md ready to show inside a page or dialog whose own title is an `h<under>`:
 * - drops the file's own `# Changelog` title, which the page or dialog already shows;
 * - makes each release's heading the level just below that title, and every other heading (such as
 *   "Features" or "Bug Fixes") the level below that, so headings go in order with none skipped, as
 *   WCAG 1.3.1 needs. semantic-release writes a major release as `#`, a minor one as `##` and some
 *   patches as `###`, so the file's own levels can't simply be shifted;
 * - leaves fenced code alone, since a `#` there is not a heading.
 *
 * Returns an empty string when there are no releases yet.
 */
export const prepareChangelog = (markdown: string, under: number): string => {
  let inFence = false;
  const lines = markdown
    .replace(/\r\n/g, '\n')
    .replace(/^\s*#\s+Changelog\s*\n/i, '')
    .split('\n')
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return line;
      const heading = /^#{1,6}\s+(.*)$/.exec(line);
      if (!heading) return line;
      const level = Math.min(6, under + (RELEASE_HEADING.test(heading[1]!) ? 1 : 2));
      return `${'#'.repeat(level)} ${heading[1]}`;
    });
  return lines.join('\n').trim();
};
