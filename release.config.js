/**
 * semantic-release, run by .github/workflows/release.yml after CI passes on `main`.
 *
 * It reads the Conventional Commit messages since the last release (`fix:` → patch, `feat:` → minor,
 * `feat!:` or a `BREAKING CHANGE:` footer → major; anything else makes no release), then:
 * 1. writes the new version into package.json (shown in the site footer as "Version: x.y.z"),
 * 2. adds the release notes to the top of CHANGELOG.md (shown when that footer button is clicked),
 * 3. commits both to `main` with [skip ci], tags it `vX.Y.Z` and creates a GitHub Release.
 *
 * Nothing is published to npm: the package is private.
 */
import process from 'node:process';

const repository = process.env['GITHUB_REPOSITORY'];

/** @type {import('semantic-release').GlobalConfig} */
export default {
  branches: ['main'],
  tagFormat: 'v${version}',
  // package.json names the public repository; in CI, release the repository the workflow runs in.
  ...(repository ? { repositoryUrl: `https://github.com/${repository}.git` } : {}),
  plugins: [
    ['@semantic-release/commit-analyzer', { preset: 'conventionalcommits' }],
    ['@semantic-release/release-notes-generator', { preset: 'conventionalcommits' }],
    ['@semantic-release/changelog', { changelogFile: 'CHANGELOG.md', changelogTitle: '# Changelog' }],
    ['@semantic-release/npm', { npmPublish: false }],
    [
      '@semantic-release/git',
      {
        assets: ['package.json', 'CHANGELOG.md'],
        message: 'chore(release): ${nextRelease.version} [skip ci]\n\n${nextRelease.notes}',
      },
    ],
    // No comments or labels on the issues and pull requests in a release: the first release covers
    // the whole history, and would comment on every one of them.
    ['@semantic-release/github', { successComment: false, failComment: false, releasedLabels: false }],
  ],
};
