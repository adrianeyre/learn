// Reads Vitest's coverage/coverage-summary.json and prints a Markdown table for the GitHub Actions job summary.
// The README's coverage badge comes from Codecov, which CI sends coverage/lcov.info to.
import { readFileSync } from 'node:fs';

const summary = JSON.parse(readFileSync('coverage/coverage-summary.json', 'utf8')).total;
const pct = (metric) => Math.round(summary[metric].pct * 10) / 10;

const rows = ['lines', 'statements', 'functions', 'branches'].map(
  (m) => `| ${m[0].toUpperCase()}${m.slice(1)} | ${pct(m)}% | ${summary[m].covered} / ${summary[m].total} |`,
);
process.stdout.write(
  ['## Unit test coverage', '', '| Metric | Covered | Count |', '| --- | ---: | ---: |', ...rows, ''].join('\n'),
);
