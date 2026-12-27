# Learn

[![CI](https://github.com/adrianeyre/learn/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/adrianeyre/learn/actions/workflows/ci.yml?query=branch%3Amain)
[![Coverage](https://codecov.io/gh/adrianeyre/learn/graph/badge.svg?branch=main)](https://codecov.io/gh/adrianeyre/learn)
[![Release](https://github.com/adrianeyre/learn/actions/workflows/release.yml/badge.svg?branch=main)](https://github.com/adrianeyre/learn/actions/workflows/release.yml)
[![Deploy](https://github.com/adrianeyre/learn/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/adrianeyre/learn/actions/workflows/deploy.yml)
[![Latest release](https://img.shields.io/github/v/release/adrianeyre/learn?sort=semver)](https://github.com/adrianeyre/learn/releases/latest)
[![Version](https://img.shields.io/github/package-json/v/adrianeyre/learn/main?label=version)](CHANGELOG.md)
[![Node](https://img.shields.io/badge/node-%3E%3D26-339933?logo=node.js&logoColor=white)](package.json)
[![pnpm](https://img.shields.io/badge/pnpm-%3E%3D12-F69220?logo=pnpm&logoColor=white)](package.json)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-FE5196?logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org)
[![semantic-release](https://img.shields.io/badge/semantic--release-conventionalcommits-e10079?logo=semantic-release)](https://github.com/semantic-release/semantic-release)
[![WCAG 2.2 AA](https://img.shields.io/badge/WCAG_2.2-AA-1e7a3c)](docs/architectural-decision-record/0012-wcag-2-2-aa-is-release-blocking.md)
[![TypeScript 7](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white)](tsconfig.json)
[![Astro 7](https://img.shields.io/badge/Astro-7-bc52ee?logo=astro&logoColor=white)](https://astro.build)
[![Code licence: MIT](https://img.shields.io/badge/code_licence-MIT-blue)](LICENSE)
[![Content licence: CC BY-NC-SA 4.0](https://img.shields.io/badge/content_licence-CC_BY--NC--SA_4.0-lightgrey)](LICENSE-CONTENT.md)

A free, fun, interactive training site. Each Course is split into bite-size Lessons: an Overview, Steps that teach one
idea at a time, guided Terminal Labs where you type real commands and see real output, short 3D clips of how things fit
together, then hands-on Challenges and randomised Quizzes. No accounts, and the site sets no cookies and doesn't
track you: your progress stays in your browser, and YouTube videos load only if you play them. Live at **https://learn.adrianeyre.co.uk**.

![The Learn home page](docs/images/screenshots/home.png)

## What's inside

- **53 Courses, over 500 Lessons** across Technology (Docker, Kubernetes, Git, Kafka, SQL, Terraform, …),
  Development Fundamentals (Clean Code, SOLID, TDD, Design Patterns, Secure Coding, How LLMs Work, RAG, …) and Leadership & Management
  (Becoming a Manager, Difficult Conversations, Communicating Clearly, Money & Metrics for Managers, Leading Leaders, …).
- **Terminal Labs**: a practice terminal in the browser that explains each command, lets you type it, and shows what
  the real tool prints.
- **Challenges, Scenarios and Quizzes** with an explanation for every answer, plus points and Badges.
- **Cheatsheets** as accessible web pages and printable A4 PDFs.
- **Read Aloud** in neural voices, **Learning Preferences**, light and dark themes, and **WCAG 2.2 AA** throughout.

| A Lesson                                             | A Terminal Lab                                                              |
| ---------------------------------------------------- | --------------------------------------------------------------------------- |
| ![A Lesson page](docs/images/screenshots/lesson.png) | ![A Terminal Lab mid-way through](docs/images/screenshots/terminal-lab.png) |
| **A Quiz Question and its explanation**              | **Dark theme**                                                              |
| ![A Quiz Question](docs/images/screenshots/quiz.png) | ![A Lesson in the dark theme](docs/images/screenshots/lesson-dark.png)      |

More screenshots and how each feature works: [About Learn](docs/about.md) and [Using Learn](docs/using-learn.md).

## Run it on your computer

You need **Git**, **Node.js** (the version in [`.nvmrc`](.nvmrc)) and **pnpm** (the version in `package.json`).
Follow the guide for your system:

| [🍎 macOS](docs/setup/macos.md) | [🐧 Linux](docs/setup/linux.md) | [🪟 Windows](docs/setup/windows.md) (WSL 2 or PowerShell) |
| ------------------------------- | ------------------------------- | --------------------------------------------------------- |

The short version, once Node.js is installed:

```sh
git clone https://github.com/adrianeyre/learn.git
cd learn
npm install --global corepack@latest && corepack enable   # provides the pinned pnpm
pnpm install
pnpm exec playwright install chromium                    # the build prints Cheatsheet PDFs with it
pnpm dev                                                 # http://localhost:4321
```

On Windows without WSL, clone with `git clone --config core.autocrlf=false …` so files keep Unix line endings
([why](docs/setup/windows.md#2-get-the-code-with-unix-line-endings)).

| Command         | What it does                                                            |
| --------------- | ----------------------------------------------------------------------- |
| `pnpm dev`      | Start the dev server at http://localhost:4321                           |
| `pnpm build`    | Validate all content, then build the static site into `dist/`           |
| `pnpm preview`  | Serve the built `dist/` locally                                         |
| `pnpm lint`     | ESLint and Prettier checks (`pnpm format` fixes formatting)             |
| `pnpm check`    | Type-check with TypeScript                                              |
| `pnpm test`     | Unit tests (Vitest)                                                     |
| `pnpm test:e2e` | End-to-end and axe accessibility tests (run `pnpm build` first)         |
| `pnpm video`    | Render a Lesson's or Course's narrated videos ([guide](docs/videos.md)) |

Every command is in the [Development guide](docs/development.md).

## Documentation

| Guide                                                                 | What's in it                                                        |
| --------------------------------------------------------------------- | ------------------------------------------------------------------- |
| [About Learn](docs/about.md)                                          | What Learn is, every Course, how a Lesson works, the tech stack     |
| [Using Learn](docs/using-learn.md)                                    | A Learner's guide: Lessons, Labs, Quizzes, progress, Settings, keys |
| [Set up on macOS](docs/setup/macos.md)                                | Install the tools and run the site on a Mac                         |
| [Set up on Linux](docs/setup/linux.md)                                | Ubuntu, Debian, Fedora and Arch                                     |
| [Set up on Windows](docs/setup/windows.md)                            | WSL 2 (recommended) or native PowerShell                            |
| [Development guide](docs/development.md)                              | Commands, project layout, content validation, versions              |
| [Testing](docs/testing.md)                                            | Unit, end-to-end, accessibility and Lighthouse tests                |
| [Sample App and Practice Repositories](docs/practice-repositories.md) | The code the Courses run on your own computer, and what each needs  |
| [Continuous integration](docs/continuous-integration.md)              | Every CI job, what runs when, pinning and coverage                  |
| [Deployment and releases](docs/deployment.md)                         | GitHub Pages, self-hosting, semantic-release                        |
| [Videos](docs/videos.md)                                              | Narration scripts, rendering, approval, YouTube and privacy checks  |
| [Brand, icons and sharing](docs/brand-and-sharing.md)                 | Icons, social cards, SEO and the footer documents                   |
| [Troubleshooting](docs/troubleshooting.md)                            | Fixes for common set-up and build problems                          |

For contributors:

- Writing content: [`CONTRIBUTING.md`](CONTRIBUTING.md)
- Domain language: [`GLOSSARY.md`](GLOSSARY.md)
- Product requirements: [`docs/product-requirements-document/0001-learn-platform.md`](docs/product-requirements-document/0001-learn-platform.md)
- Decisions: [`docs/architectural-decision-record/`](docs/architectural-decision-record/)
- Manual accessibility checks: [`docs/accessibility-checklist.md`](docs/accessibility-checklist.md)

## Tech

TypeScript throughout, React for every interactive component, [Astro](https://astro.build) (static output) for pages
and MDX, and React Three Fiber for the 3D clips. No backend: Progress lives in the browser. See
[ADR 0002](docs/architectural-decision-record/0002-astro-with-react-islands-and-react-three-fiber.md).

## Licences

- Code: [MIT](LICENSE)
- Course content and Cheatsheets: [CC BY-NC-SA 4.0](LICENSE-CONTENT.md)

Source: https://github.com/adrianeyre/learn
