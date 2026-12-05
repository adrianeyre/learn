// Prints a veraPDF PDF/UA report (JSON, from `verapdf --format json`) as Markdown for the job summary (#63).
// Usage: node scripts/verapdf-summary.mjs verapdf.json
// The check is a warning, never a failure: Chromium's tagged PDFs aren't fully PDF/UA-1, and the
// Cheatsheet web page is the accessible version (ADR 0012). This always exits 0.
import { readFileSync } from 'node:fs';

const file = process.argv[2] ?? 'verapdf.json';
const escape = (s) => String(s).replaceAll('|', '\\|').replaceAll('\n', ' ');

let report;
try {
  report = JSON.parse(readFileSync(file, 'utf8')).report;
} catch (error) {
  console.log(`## ⚠️ veraPDF (PDF/UA-1)\n\nNo report could be read from \`${file}\`: ${error.message}`);
  process.exit(0);
}

const results = (job) => [job.validationResult ?? []].flat();
const jobs = report.jobs ?? [];
const failing = jobs.filter((job) => results(job).some((r) => !r.compliant));
console.log(failing.length ? '## ⚠️ veraPDF (PDF/UA-1): warnings\n' : '## ✅ veraPDF (PDF/UA-1)\n');
console.log(
  `${jobs.length} Cheatsheet PDF(s) checked, ${jobs.length - failing.length} compliant. ` +
    'This is a warning only; it does not fail CI.\n',
);

for (const job of jobs) {
  const name = (job.itemDetails?.name ?? 'PDF').replace(/^\/data\//, '');
  for (const result of results(job)) {
    if (result.compliant) {
      console.log(`### ✅ \`${name}\`\n`);
      continue;
    }
    const rules = result.details?.ruleSummaries ?? [];
    console.log(`### ⚠️ \`${name}\`: ${result.details?.failedChecks ?? '?'} failed checks\n`);
    console.log('| Clause | Test | Failed checks | Rule |\n|---|---|---|---|');
    for (const rule of rules) {
      console.log(`| ${rule.clause} | ${rule.testNumber} | ${rule.failedChecks} | ${escape(rule.description)} |`);
    }
    console.log('');
  }
  if (job.taskException)
    console.log(
      `### ⚠️ \`${name}\`: veraPDF could not check it: ${escape(job.taskException.exceptionMessage ?? '')}\n`,
    );
}
