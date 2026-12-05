import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SITE_VERSION, prepareChangelog, versionLabel } from '../../src/lib/version';

describe('site version', () => {
  it('is the version in package.json, shown as "Version: x.y.z"', () => {
    const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as {
      version: string;
    };
    expect(SITE_VERSION).toBe(pkg.version);
    expect(SITE_VERSION).toMatch(/^\d+\.\d+\.\d+/);
    expect(versionLabel()).toBe(`Version: ${pkg.version}`);
    expect(versionLabel('1.0.0')).toBe('Version: 1.0.0');
  });
});

describe('prepareChangelog', () => {
  // The shape @semantic-release/changelog writes, with the conventionalcommits preset.
  const changelog = [
    '# Changelog',
    '',
    '## [1.1.0](https://github.com/o/r/compare/v1.0.0...v1.1.0) (2026-12-04)',
    '',
    '### Features',
    '',
    '* show the version in the footer ([abc1234](https://github.com/o/r/commit/abc1234))',
    '',
    '```sh',
    '# not a heading',
    '```',
    '',
    '# [1.0.0](https://github.com/o/r/compare/v0.0.0...v1.0.0) (2026-12-03)',
    '',
  ].join('\n');

  it("drops the file's own title and nests every heading under the dialog's h2", () => {
    const out = prepareChangelog(changelog, 2);
    expect(out).not.toMatch(/^#+ Changelog/m);
    expect(out).toMatch(/^#### \[1\.1\.0\]/m);
    expect(out).toMatch(/^##### Features$/m);
    expect(out).toMatch(/^### \[1\.0\.0\]/m);
    expect(out).toContain('\n# not a heading\n');
  });

  it("nests headings under a page's h1, and never goes past h6", () => {
    expect(prepareChangelog(changelog, 1)).toMatch(/^### \[1\.1\.0\]/m);
    expect(prepareChangelog('###### Deep\n', 2)).toBe('###### Deep');
  });

  it('is empty when there are no releases yet, whatever the line endings', () => {
    expect(prepareChangelog('# Changelog\r\n', 2)).toBe('');
    expect(prepareChangelog('', 2)).toBe('');
  });
});
