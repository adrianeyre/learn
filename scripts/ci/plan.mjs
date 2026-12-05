// Works out what a CI run needs to test, for ci.yml's `plan` job, and writes it to $GITHUB_OUTPUT (or prints it).
//
// On `main` (a push, or run by hand) everything runs. On a pull request the site's jobs always run, but the Sample
// App's jobs, the Practice Repositories and the veraPDF check run only when the pull request changes their files (or
// CI itself), so most pull requests skip the slow, Docker- and macOS-heavy jobs they can't affect.
//
// Practice Repository suites are packed into a few groups per runner type, longest first, by how long each takes, so
// a group finishes in about the same time as the others; scripts/ci/practice-suites.sh runs a group's suites on one
// runner (one at a time on Linux's two CPUs, two at a time on macOS's three). macOS runners are the scarce ones (only
// five run at a time), so macOS gets four groups; Linux gets six.
//
// Usage: node scripts/ci/plan.mjs [changed-file …]   with GITHUB_EVENT_NAME=pull_request to plan for those files.
import { appendFileSync } from 'node:fs';

/**
 * Every Practice Repository suite: about how many seconds its test.sh takes on a CI runner, and where it runs.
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
  observability: { seconds: 165, linux: true, macos: true },
  architecture: { seconds: 125, linux: true, macos: true },
  fp: { seconds: 80, linux: true, macos: true },
  concurrency: { seconds: 120, linux: true, macos: true },
  oop: { seconds: 40, linux: true, macos: true },
  agents: { seconds: 95, linux: true, macos: true },
  networking: { seconds: 120, linux: 'docker' },
  terraform: { seconds: 240, linux: 'docker', terraform: true },
  sql: { seconds: 120, linux: 'docker' },
  redis: { seconds: 120, linux: 'docker' },
  cdk: { seconds: 400, linux: true, macos: true },
  llm: { seconds: 30, linux: true, macos: true, also: ['src/content/labs/how-llms-work/'] },
  llmapp: { seconds: 40, linux: true, macos: true },
};

const GROUPS = { linux: 6, macos: 4 };
// concurrency-practice and llmapp-practice check wall-clock timings, so ci.yml runs them on their own after the rest
// of their group (SOLO).

/** A change to any of these can change what every job does, so it runs everything. */
const CI_FILES = /^(\.github\/workflows\/ci\.yml|\.github\/actions\/|scripts\/ci\/)/;
const CHEATSHEET_FILES =
  /^(src\/content\/cheatsheets\/|src\/components\/cheatsheet\/|src\/lib\/cheatsheet\/|src\/integrations\/cheatsheet-pdf\.ts|src\/pages\/courses\/\[course\]\/cheatsheets\/|src\/styles\/global\.css|scripts\/verapdf-summary\.mjs)/;

/** Splits suites into at most `count` groups of about the same total time (longest first, into the shortest group). */
export function pack(names, count) {
  const groups = Array.from({ length: Math.min(count, names.length) }, () => ({ seconds: 0, suites: [] }));
  for (const name of [...names].sort((a, b) => SUITES[b].seconds - SUITES[a].seconds || a.localeCompare(b))) {
    const group = groups.reduce((min, g) => (g.seconds < min.seconds ? g : min));
    group.suites.push(name);
    group.seconds += SUITES[name].seconds;
  }
  return groups.map((g, i) => ({ group: `${i + 1}`, suites: g.suites.join(' ') }));
}

/** What to run, given the event and (for a pull request) the files it changes. */
export function plan(event, files) {
  const all = event !== 'pull_request' || files.some((f) => CI_FILES.test(f));
  const changed = (prefix) => all || files.some((f) => f.startsWith(prefix));
  const suites = Object.keys(SUITES).filter((name) =>
    [`src/practice/${name}-practice/`, ...(SUITES[name].also ?? [])].some(changed),
  );
  const where = (os, value) => suites.filter((name) => SUITES[name][os] === value);

  return {
    sample_app: changed('sample-app/'),
    cheatsheets: all || files.some((f) => CHEATSHEET_FILES.test(f)),
    practice_linux: pack(where('linux', true), GROUPS.linux),
    practice_docker: where('linux', 'docker').map((name) => ({
      suite: name,
      run: SUITES[name].args ? `${name}:${SUITES[name].args}` : name,
      terraform: Boolean(SUITES[name].terraform),
    })),
    practice_macos: pack(where('macos', true), GROUPS.macos),
    git_windows: where('windows', true).length > 0,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = plan(process.env.GITHUB_EVENT_NAME ?? 'push', process.argv.slice(2));
  const lines = Object.entries(result).map(([k, v]) => `${k}=${typeof v === 'string' ? v : JSON.stringify(v)}`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join('\n')}\n`);
  console.log(lines.join('\n'));
}
