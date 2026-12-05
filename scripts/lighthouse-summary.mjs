// Prints Lighthouse scores from .lighthouseci/manifest.json as a Markdown table.
import { readFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync('.lighthouseci/manifest.json', 'utf8'));
const pct = (n) => (typeof n === 'number' ? Math.round(n * 100) : '–');
console.log('## Lighthouse\n\n| Page | Performance | Accessibility | Best practices | SEO |\n|---|---|---|---|---|');
for (const run of manifest.filter((r) => r.isRepresentativeRun)) {
  const s = run.summary;
  console.log(
    `| ${new URL(run.url).pathname} | ${pct(s.performance)} | ${pct(s.accessibility)} | ${pct(s['best-practices'])} | ${pct(s.seo)} |`,
  );
}
