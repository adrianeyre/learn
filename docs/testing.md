# Testing

[← Back to the README](../README.md)

Learn has four layers of automated checks. CI runs all of them on every pull request
([Continuous integration](continuous-integration.md)), and you can run each one locally.

| Layer               | Command                   | Tool                           | Checks                                                     |
| ------------------- | ------------------------- | ------------------------------ | ---------------------------------------------------------- |
| Static checks       | `pnpm lint`, `pnpm check` | ESLint, Prettier, TypeScript   | Code style, formatting, accessibility lint rules and types |
| Unit tests          | `pnpm test`               | Vitest, Testing Library, jsdom | The logic in `src/lib` and `src/remark`                    |
| End-to-end tests    | `pnpm test:e2e`           | Playwright, axe-core           | Every page of the built site, in a real browser            |
| Performance and SEO | `pnpm lhci`               | Lighthouse CI                  | Performance ≥ 90 on Course pages, SEO 100                  |

## Unit tests

```sh
pnpm test                   # run once
pnpm test:watch             # re-run as you save
pnpm test:coverage          # with a V8 coverage report in coverage/
```

Tests live in [`tests/unit/`](../tests/unit/). Coverage is measured on the logic layer (`src/lib`, `src/remark`);
components and pages are covered end to end.

## End-to-end and accessibility tests

E2E tests run against the **production build**, so build first:

```sh
pnpm exec playwright install chromium     # once
pnpm build
pnpm test:e2e
```

Playwright starts `pnpm preview` on port 4321 for you (or reuses one already running). The tests are in projects by
kind, so you can run part of the suite:

```sh
pnpm test:e2e --project=site              # the journeys, reflow and page checks: what main runs after a merge
pnpm test:e2e --project=courses           # every Course's Lessons, running each Terminal Lab to the end (slowest)
pnpm test:e2e --project=axe               # axe on every page, in light and dark themes
pnpm test:e2e --project=keyboard          # the whole Tab order of every page
pnpm test:e2e --project=forced            # every page in forced colours
pnpm test:e2e --project=leadership        # the Leadership Courses' accessibility checklist
pnpm test:e2e tests/e2e/quiz.spec.ts      # one file
pnpm test:e2e --ui                        # Playwright's interactive UI
```

The E2E suite includes:

- **axe** (WCAG 2.2 AA rules) on every page, in light and dark themes;
- the **whole Tab order** of every page: visible focus, nothing hidden, no keyboard traps;
- **reflow** at 320 px and **forced colours** (Windows high contrast);
- **keyboard-only journeys** through the Quiz, every Challenge type, Lesson Steps and the welcome screen.

Keyboard tests use the helpers in [`tests/e2e/keyboard.ts`](../tests/e2e/keyboard.ts); see
[`CONTRIBUTING.md`](../CONTRIBUTING.md#testing-accessibility). Automated checks can't hear a screen reader, so a
person also works through the [manual accessibility checklist](accessibility-checklist.md) before every release.

## Lighthouse

```sh
pnpm build
pnpm lhci
```

The budgets are in [`lighthouserc.cjs`](../lighthouserc.cjs).

## Cheatsheet PDFs

`pnpm build` fails if a Cheatsheet PDF is longer than two A4 pages, or isn't tagged with a document outline and the
en-GB language. CI also checks the PDFs against PDF/UA with [veraPDF](https://verapdf.org/) and reports any issues as
a warning.

## Sample App and Practice Repositories

Each has its own tests; see [Sample App and Practice Repositories](practice-repositories.md#testing-them).
