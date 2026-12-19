// Replays the RAG Course's Terminal Labs against a fresh learn-rag-practice, and checks every Lab Step's output is
// exactly what the Practice Repository prints (ADR 0023: Terminal Labs always show Practice Model output).
//
//   node src/practice/rag-practice/replay-labs.mjs                 every Lesson
//   node src/practice/rag-practice/replay-labs.mjs why-retrieval   one or more Lessons, by slug
//   node src/practice/rag-practice/replay-labs.mjs --in-turn       every Lesson, one after another, in one repository
//
// Each Lesson's Labs run in order in one fresh repository, built by setup.sh, so a Lab can rely on the ones before
// it. With --in-turn, every Lesson runs in the same repository, as a Learner taking the Course in order would, so a
// Lesson that leaves the repository in a state the next one can't start from fails too. Steps that set up Python (python3 -m venv, source, pip install) or build the repository are skipped: the
// replay uses the python3 on PATH, which needs pytest installed (set PYTHON_BIN to a virtualenv's bin folder). Run by
// src/practice/rag-practice/test.sh when Node.js and the site's node_modules are there.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

// LEARN_ROOT is the Learn repository, when this file runs from a copy (test.sh does that in CI, beside the yaml package).
const root = process.env.LEARN_ROOT ?? resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const here = join(root, 'src/practice/rag-practice');
const course = parse(readFileSync(join(root, 'src/content/courses/retrieval-augmented-generation.yaml'), 'utf8'));
const inTurn = process.argv.includes('--in-turn');
const named = process.argv.slice(2).filter((arg) => arg !== '--in-turn');
const slugs = named.length ? named : course.lessons;

const SKIP = /^(python3? -m venv |source |\. \.venv|pip3? install|bash learn\/|cd |git clone )/;
const bin = process.env.PYTHON_BIN ? `${process.env.PYTHON_BIN}:` : '';
const env = { ...process.env, PATH: `${bin}${process.env.PATH}`, PYTHONDONTWRITEBYTECODE: '1', LC_ALL: 'C.UTF-8' };
for (const name of ['PRACTICE_MODEL_URL', 'PRACTICE_MODEL_NAME', 'PRACTICE_MODEL_API_KEY', 'LEARN_EMBED_MODEL'])
  delete env[name];

/**
 * Output as the Lab shows it: the repository at /home/you/learn-rag-practice on Linux (the only lines that differ on
 * macOS), no trailing spaces or blank lines, and pytest's timing and the Python patch version left out.
 */
const normal = (text, repo = '') =>
  text
    .replaceAll(repo || '\0', '/home/you/learn-rag-practice')
    .replace(/^platform \w+ -- Python \d+\.\d+\.\d+/m, 'platform linux -- Python 3.x.x')
    .replace(/ in \d+\.\d+s/g, ' in 0.00s')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .replace(/\n+$/, '');

/** A new learn-rag-practice, built by setup.sh in a temporary folder. */
function fresh() {
  const work = mkdtempSync(join(tmpdir(), 'rag-labs-'));
  execFileSync('bash', [join(here, 'setup.sh')], { cwd: work, env, stdio: 'ignore' });
  return { work, repo: realpathSync(join(work, 'learn-rag-practice')) };
}

let failures = 0;
let steps = 0;
const shared = inTurn ? fresh() : null;
for (const slug of slugs) {
  const labs = parse(readFileSync(join(root, `src/content/labs/retrieval-augmented-generation/${slug}.yaml`), 'utf8'));
  const { work, repo } = shared ?? fresh();
  for (const lab of labs.labs) {
    lab.steps.forEach((step, i) => {
      const command = step.accept[0].replace(/^python3? /, 'python3 ');
      if (SKIP.test(command)) return;
      steps += 1;
      let out;
      try {
        out = execFileSync('bash', ['-c', `${command} 2>&1`], { cwd: repo, env, encoding: 'utf8' });
      } catch (error) {
        out = `${error.stdout ?? ''}`;
      }
      const want = normal(step.output ?? '');
      const got = normal(out, repo);
      if (want !== got) {
        failures += 1;
        console.log(
          `✗ ${slug} › ${lab.id} › step ${i + 1}: ${step.accept[0]}\n--- expected\n${want}\n--- got\n${got}\n`,
        );
      }
    });
  }
  if (!shared) rmSync(work, { recursive: true, force: true });
}
if (shared) rmSync(shared.work, { recursive: true, force: true });
const how = inTurn ? ', taking every Lesson in turn' : '';
console.log(
  failures
    ? `✗ ${failures} of ${steps} Lab Steps differ${how}`
    : `✓ ${steps} Lab Steps print exactly what the Labs show${how}`,
);
process.exit(failures ? 1 : 0);
