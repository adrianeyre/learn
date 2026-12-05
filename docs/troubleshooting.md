# Troubleshooting

[← Back to the README](../README.md)

## `pnpm install` fails

**`Unsupported engine` / `ERR_PNPM_UNSUPPORTED_ENGINE`**: your Node.js is older than `.nvmrc`. Run `nvm install`
(or `fnm install`) in the repository, then `nvm use`.

**`corepack: command not found`**: newer Node.js releases don't include Corepack. Install it with
`npm install --global corepack@latest`, or skip it and run `npm install --global pnpm`.

**A version "is not old enough" / `minimumReleaseAge`**: pnpm won't install a version published less than three days
ago ([ADR 0013](architectural-decision-record/0013-always-on-latest-stable-versions.md)). Wait, or pin the previous
version.

**`ERR_PNPM_IGNORED_BUILDS` or a package's install script is blocked**: only packages under `allowBuilds` in
`pnpm-workspace.yaml` may run install scripts. Add the package there (with a comment saying why) if it truly needs
one.

## `pnpm build` fails

**A message like `file.mdx:21 [code-caption] …`**: some content breaks a rule. The message names the file, line and
rule; see [`CONTRIBUTING.md`](../CONTRIBUTING.md).

**`Executable doesn't exist` / browser not found**: the build prints the Cheatsheet PDFs with Chromium. Run
`pnpm exec playwright install chromium`.

**A Cheatsheet PDF is too long**: Cheatsheets must fit on two A4 pages. Shorten it.

## Chromium won't start on Linux

Missing system libraries (`error while loading shared libraries`). On Ubuntu or Debian, run
`pnpm exec playwright install-deps chromium` (needs `sudo`). On other distributions, install the libraries listed in
the error with your package manager.

## `pnpm test:e2e` fails straight away

- Run `pnpm build` first: E2E tests run against `dist/`.
- Port 4321 is in use: stop the other server (for example `pnpm dev`), or Playwright reuses it, and the dev server
  isn't the production build.

## `pnpm lint` fails on every file (Windows)

Your files have Windows line endings. Follow
[Get the code with Unix line endings](setup/windows.md#2-get-the-code-with-unix-line-endings).

## `bash\r: No such file or directory` (Windows)

A shell script has Windows line endings. Clone with `core.autocrlf=false` (see above), or clone inside WSL.

## `pnpm dev` doesn't notice changes (WSL)

The code is on the Windows drive (`/mnt/c/…`). Clone it into your Linux home folder, such as `~/learn`.

## Read Aloud is silent or uses a robotic voice

The neural voices download on first use (tens of MB). Until then, or offline, your device's own voice reads. Some
browsers have no voices installed; check your operating system's speech settings.

## My progress disappeared

Progress lives only in your browser, so clearing site data, a private window or a different browser starts fresh.
Use **Your progress → Save progress to a file** to keep a backup. See [Using Learn](using-learn.md#10-your-progress-points-and-badges).

## Still stuck?

[Open an issue](https://github.com/adrianeyre/learn/issues) with your operating system, `node --version`,
`pnpm --version` and the full error.
