// Works out what a CI run needs to test, for ci.yml's `plan` job, and writes it to $GITHUB_OUTPUT (or prints it).
//
// The Sample App's jobs, the Practice Repositories and the veraPDF check run only when the change touches their files
// (or, on a pull request, CI itself): on a pull request, the files it changes; on `main`, the files the push changed (a
// merge brings in what its pull request changed, which that pull request has already tested). With no list of files,
// everything runs. Lighthouse runs on pull requests only.
//
// The E2E tests are Playwright projects (playwright.config.ts), each split into shards that take about the same time.
// A pull request runs every project. A push to `main`, or a run by hand, runs only `site`: its pull request has
// already run the sweeps of every page, so `main` checks the site's journeys and moves on to deploy and release.
//
// Practice Repository suites are packed into a few groups per runner type, longest first, by how long each takes, so
// a group finishes in about the same time as the others; scripts/ci/practice-suites.sh runs a group's suites on one
// runner (one at a time on Linux's two CPUs, two at a time on macOS's three). macOS runners are the scarce ones (only
// five run at a time), so macOS gets four groups; Linux gets six.
//
// Usage: node scripts/ci/plan.mjs [changed-file …]   with GITHUB_EVENT_NAME (pull_request, push or workflow_dispatch);
//        PLAN_ALL=1 plans for every file (when the changed files aren't known).
import { appendFileSync } from 'node:fs';

/**
 * Every Practice Repository suite: about how many seconds its test.sh takes on a CI runner, and where it runs.
 * `macosSeconds` is for the suites that take far longer on a hosted macOS runner (timings, threads and many Python
 * processes run several times slower there), so macOS groups are packed by what they really take there.
 * `linux: 'docker'` suites need Docker (macOS runners have none), so each gets a runner of its own; `args` are passed
 * to its test.sh on Linux. Windows Learners use WSL (Linux), except for the Git Course, which also runs in Git Bash.
 * `also` lists other paths whose changes the suite checks, such as the Terminal Labs its test.sh replays.
 */
const SUITES = {
  git: { seconds: 30, linux: true, macos: true, windows: true },
  cli: { seconds: 15, linux: true, macos: true },
  bash: { seconds: 40, linux: true, macos: true },
  solid: { seconds: 55, linux: true, macos: true },
  eda: { seconds: 80, linux: 'docker', args: '--kafka', macos: true },
  tdd: { seconds: 70, linux: true, macos: true },
  patterns: { seconds: 50, linux: true, macos: true },
  ddd: { seconds: 50, linux: true, macos: true },
  api: { seconds: 40, linux: true, macos: true },
  secure: { seconds: 95, linux: true, macos: true },
  dsa: { seconds: 150, linux: true, macos: true },
  db: { seconds: 50, linux: true, macos: true },
  clean: { seconds: 35, linux: true, macos: true },
  debug: { seconds: 45, linux: true, macos: true },
  rag: {
    seconds: 150,
    linux: true,
    macos: true,
    also: [
      'src/content/labs/retrieval-augmented-generation/',
      'src/content/courses/retrieval-augmented-generation.yaml',
    ],
  },
  observability: { seconds: 165, linux: true, macos: true, macosSeconds: 1500 },
  architecture: { seconds: 125, linux: true, macos: true, macosSeconds: 2000 },
  fp: { seconds: 80, linux: true, macos: true },
  concurrency: { seconds: 120, linux: true, macos: true, macosSeconds: 700 },
  oop: { seconds: 40, linux: true, macos: true },
  agents: { seconds: 95, linux: true, macos: true, macosSeconds: 810 },
  networking: { seconds: 120, linux: 'docker' },
  terraform: { seconds: 240, linux: 'docker', terraform: true },
  sql: { seconds: 120, linux: 'docker' },
  redis: { seconds: 120, linux: 'docker' },
  cdk: { seconds: 400, linux: true, macos: true, macosSeconds: 420 },
  llm: { seconds: 30, linux: true, macos: true, also: ['src/content/labs/how-llms-work/'] },
  langgraph: {
    seconds: 300,
    linux: true,
    macos: true,
    macosSeconds: 900,
    also: ['src/content/labs/langgraph/', 'src/content/courses/langgraph.yaml'],
  },
  llmapp: { seconds: 40, linux: true, macos: true, macosSeconds: 1170 },
};

const GROUPS = { linux: 6, macos: 4 };

/**
 * E2E shards per Playwright project, from each project's test-seconds on a CI runner (four workers, about 3.8 at a
 * time): about 1,500 test-seconds a shard, or six or seven minutes, except `site`, which `main` waits for, at about
 * 450 (two minutes). courses ~11,400, axe ~12,400, keyboard ~9,100, forced ~9,300, leadership ~3,300, site ~2,800.
 */
export const E2E_SHARDS = { courses: 8, axe: 8, keyboard: 6, forced: 6, leadership: 3, site: 6 };
// concurrency-practice and llmapp-practice check wall-clock timings, so ci.yml runs them on their own after the rest
// of their group (SOLO).

/** A change to any of these can change what every job does, so it runs everything. */
const CI_FILES = /^(\.github\/workflows\/ci\.yml|\.github\/actions\/|scripts\/ci\/)/;
const CHEATSHEET_FILES =
  /^(src\/content\/cheatsheets\/|src\/components\/cheatsheet\/|src\/lib\/cheatsheet\/|src\/integrations\/cheatsheet-pdf\.ts|src\/pages\/courses\/\[course\]\/cheatsheets\/|src\/styles\/global\.css|scripts\/verapdf-summary\.mjs)/;

/**
 * Splits suites into at most `count` groups of about the same total time (longest first, into the shortest group),
 * timed for `os` ('linux' or 'macos').
 */
export function pack(names, count, os = 'linux') {
  const seconds = (name) => (os === 'macos' && SUITES[name].macosSeconds) || SUITES[name].seconds;
  const groups = Array.from({ length: Math.min(count, names.length) }, () => ({ seconds: 0, suites: [] }));
  for (const name of [...names].sort((a, b) => seconds(b) - seconds(a) || a.localeCompare(b))) {
    const group = groups.reduce((min, g) => (g.seconds < min.seconds ? g : min));
    group.suites.push(name);
    group.seconds += seconds(name);
  }
  return groups.map((g, i) => ({ group: `${i + 1}`, suites: g.suites.join(' ') }));
}

/** The E2E matrix: one entry per shard of each project the event runs. */
export function e2eShards(event) {
  const projects = event === 'pull_request' ? Object.keys(E2E_SHARDS) : ['site'];
  return projects.flatMap((project) =>
    Array.from({ length: E2E_SHARDS[project] }, (_, i) => ({ project, shard: i + 1, shards: E2E_SHARDS[project] })),
  );
}

/** What to run, given the event and the files it changes (null: not known, so everything). */
export function plan(event, files) {
  const pr = event === 'pull_request';
  // A change to CI runs everything on its pull request; after the merge, main needn't run it all again.
  const all = files === null || (pr && files.some((f) => CI_FILES.test(f)));
  const changed = (prefix) => all || files.some((f) => f.startsWith(prefix));
  const suites = Object.keys(SUITES).filter((name) =>
    [`src/practice/${name}-practice/`, ...(SUITES[name].also ?? [])].some(changed),
  );
  const where = (os, value) => suites.filter((name) => SUITES[name][os] === value);

  return {
    sample_app: changed('sample-app/'),
    cheatsheets: all || files.some((f) => CHEATSHEET_FILES.test(f)),
    practice_linux: pack(where('linux', true), GROUPS.linux, 'linux'),
    practice_docker: where('linux', 'docker').map((name) => ({
      suite: name,
      run: SUITES[name].args ? `${name}:${SUITES[name].args}` : name,
      terraform: Boolean(SUITES[name].terraform),
    })),
    practice_macos: pack(where('macos', true), GROUPS.macos, 'macos'),
    git_windows: where('windows', true).length > 0,
    e2e: e2eShards(event),
    lighthouse: pr,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = plan(process.env.GITHUB_EVENT_NAME ?? 'push', process.env.PLAN_ALL ? null : process.argv.slice(2));
  const lines = Object.entries(result).map(([k, v]) => `${k}=${typeof v === 'string' ? v : JSON.stringify(v)}`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join('\n')}\n`);
  console.log(lines.join('\n'));
}
