# Deployment and releases

[← Back to the README](../README.md)

## Deployment

When CI passes on `main`, [`deploy.yml`](../.github/workflows/deploy.yml) deploys **the exact `dist/` that CI built and
tested** to GitHub Pages with the official Pages actions, so nothing is built twice and nothing untested ships. To
redeploy without a new commit, run CI by hand on `main` (Actions → CI → Run workflow). The site is served from `/` on
the custom domain, so no base path is needed and renaming the repository doesn't change any URL.

### One-off setup

1. **DNS**: add a `CNAME` record for `learn` pointing to `adrianeyre.github.io`.
2. **Repository settings → Pages**: set _Source_ to **GitHub Actions**, set the custom domain to
   `learn.adrianeyre.co.uk` (also in [`public/CNAME`](../public/CNAME)), and tick **Enforce HTTPS** once the
   certificate is issued.
3. **Branch protection** (optional): require the **CI result** check on `main`.

### Hosting it yourself

`dist/` is plain static files, so any static host works. Build with `pnpm build`, then upload `dist/`. Change
`SITE_URL` in [`src/lib/site.ts`](../src/lib/site.ts) to your own address (it's used for canonical URLs, the sitemap
and share images), and replace or remove [`public/CNAME`](../public/CNAME).

## Releases

Every merge into `main` that passes CI can make a release. [semantic-release](https://semantic-release.org) reads the
commit messages since the last release, written as [Conventional Commits](https://www.conventionalcommits.org), and
picks the next version:

| Commit message starts with                         | Release | Example                                          |
| -------------------------------------------------- | ------- | ------------------------------------------------ |
| `fix:`                                             | patch   | `fix: keep the Quiz's focus on the first Option` |
| `feat:`                                            | minor   | `feat: release the Terraform Course`             |
| `feat!:`, or a `BREAKING CHANGE:` line in the body | major   | `feat!: move every Course under /learn/`         |

Anything else, such as `docs:`, `test:` or `chore:`, makes no release. The release writes the new version into
`package.json` and the notes into `CHANGELOG.md`, so don't edit either by hand. The workflow is
[`release.yml`](../.github/workflows/release.yml) and the settings are in [`release.config.js`](../release.config.js).

A merge that makes a release deploys twice: first the merge itself, still showing the old version in the footer, then,
about ten minutes later, the release. For the second, `release.yml` runs CI again on `main`, and that run's last job
starts `deploy.yml`.
