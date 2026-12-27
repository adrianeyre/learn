# Development guide

[← Back to the README](../README.md)

Set up your computer first: [macOS](setup/macos.md), [Linux](setup/linux.md) or [Windows](setup/windows.md).

## Commands

| Command                          | What it does                                                                       |
| -------------------------------- | ---------------------------------------------------------------------------------- |
| `pnpm dev`                       | Start the dev server at http://localhost:4321                                      |
| `pnpm build`                     | Validate all content, then build the static site into `dist/`                      |
| `pnpm preview`                   | Serve the built `dist/` locally                                                    |
| `pnpm lint`                      | ESLint and Prettier checks (`pnpm format` fixes formatting)                        |
| `pnpm format`                    | Rewrite files with Prettier                                                        |
| `pnpm check`                     | Type-check with TypeScript                                                         |
| `pnpm test`                      | Unit tests (Vitest)                                                                |
| `pnpm test:watch`                | Unit tests, re-run as you save                                                     |
| `pnpm test:coverage`             | Unit tests with a coverage report in `coverage/`                                   |
| `pnpm test:e2e`                  | End-to-end and axe accessibility tests (Playwright) against `dist/`                |
| `pnpm video <course>[/<lesson>]` | Render a narrated video into the git-ignored `video-output/` ([Videos](videos.md)) |
| `pnpm lhci`                      | Lighthouse CI against `dist/` (Performance ≥ 90 on Course pages)                   |

Before the first build or E2E run, install the browser: `pnpm exec playwright install chromium`. The build uses it to
print each Cheatsheet as a PDF. Run `pnpm build` before `pnpm test:e2e` and `pnpm lhci`. See [Testing](testing.md).

## Project layout

```text
.
├── src/
│   ├── content/            Subjects, Courses, Lessons, Questions, Challenges, Terminal Labs, Cheatsheets and video scripts
│   ├── pages/              Astro routes: home, Subjects, Courses, Lessons, Quizzes, icons and share images
│   ├── components/         React and Astro components (lesson, quiz, terminal, challenge, read-aloud, …)
│   ├── scenes/             The 3D "How it fits together" clips, written in code
│   ├── lib/                Logic shared by components, unit-tested
│   ├── remark/             The Markdown plugins that turn Lesson MDX into Steps
│   ├── integrations/       Astro integrations: content validation and Cheatsheet PDFs
│   ├── layouts/            Page layouts, including every page's meta tags
│   ├── brand/              The logo as SVG; every icon is rendered from it at build time
│   ├── practice/           One Practice Repository per Course that needs its own codebase
│   └── styles/             Global CSS
├── public/                 Files served as they are: Scene fallback pictures, robots.txt, CNAME
├── tests/
│   ├── unit/               Vitest tests
│   └── e2e/                Playwright tests, including axe and keyboard-only journeys
├── sample-app/             The Learn Café, the Sample App used by many Courses
├── scripts/                CI helpers, report summaries and the video build (`video/`)
└── docs/                   These guides, the PRD, the ADRs and content templates
```

See [Sample App and Practice Repositories](practice-repositories.md) for the folders the Courses use, and
[`CONTRIBUTING.md`](../CONTRIBUTING.md#where-things-live) for exactly where each kind of content goes.

## Content validation

`pnpm build` fails if any content breaks a rule
([PRD §13.1](product-requirements-document/0001-learn-platform.md)). Every message names the file and the rule, for
example:

```text
src/content/lessons/docker/why-containers.mdx:21 [code-caption] code block has no caption
```

`pnpm dev` shows the same messages without stopping. The rules live in
[`src/integrations/`](../src/integrations/) and [`src/lib/content/`](../src/lib/content/).

## Writing content

Lessons, Questions, Challenges, Terminal Labs and Cheatsheets are files. Copy a template from
[`docs/templates/`](templates/) and follow [`CONTRIBUTING.md`](../CONTRIBUTING.md), which covers the writing style,
every kind of content and the accessibility rules.

## Versions

Everything runs on the latest stable releases
([ADR 0013](architectural-decision-record/0013-always-on-latest-stable-versions.md)):

- **Node.js** is pinned in [`.nvmrc`](../.nvmrc), and `engines` in `package.json` refuses anything older.
- **pnpm** is pinned by `packageManager` in `package.json`.
- Dependencies use **exact versions**, and pnpm won't install a version until it has been public for 3 days
  (`minimumReleaseAge` in [`pnpm-workspace.yaml`](../pnpm-workspace.yaml)).
- Only the packages listed under `allowBuilds` in `pnpm-workspace.yaml` may run install scripts.
- **Dependabot** opens weekly grouped update pull requests.

TypeScript 7 (the native compiler) doesn't yet ship the JavaScript API that typescript-eslint needs, so
[`.pnpmfile.cjs`](../.pnpmfile.cjs) gives those tools Microsoft's TypeScript 6 API package. The project itself is
type-checked by TypeScript 7. `.astro` files aren't type-checked yet: `astro check` doesn't support TypeScript 7, and
its replacement needs TypeScript 7.1. Keep logic in `.ts`/`.tsx` files.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org), because they decide the next release.
See [Deployment and releases](deployment.md#releases).

## Updating the README screenshots

The screenshots in [`docs/images/screenshots/`](images/screenshots/) are taken from the built site at 1280 × 800 (the
phone one at 390 × 844, 2×). To refresh them, run `pnpm build && pnpm preview`, then in another terminal:

```sh
node scripts/screenshots.mjs              # all of them, from http://localhost:4321
node scripts/screenshots.mjs http://localhost:4321 quiz terminal-lab   # just these
```

The script marks the welcome screen as seen first (except for `welcome.png`) and answers the Quiz Question correctly
from the real Question Pools; the Question itself is drawn at random, so `quiz.png` changes each time.
