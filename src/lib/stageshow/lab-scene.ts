/**
 * Picks the Terminal Lab Step that a Course's Stageshow picture shows (src/components/stageshow/TerminalLabScene.tsx),
 * straight from the Course's own Lab content, so no Course is special-cased and the picture never drifts from what
 * the Lab really teaches. Pure: give it the Labs in Lesson order.
 */

/** The parts of a Lab the picture needs (a subset of `labSchema` in src/lib/content/schemas.ts). */
export interface LabLike {
  title: string;
  prompt: string;
  steps: readonly {
    accept: readonly string[];
    output: string;
    explain: string;
    prompt?: string | undefined;
    featured?: boolean | undefined;
  }[];
}

/** One command and what it printed, as the picture's terminal shows it. */
export interface SceneCommand {
  /** The prompt's directory, shortened from the Lab's prompt, e.g. `~/sample-app` or `~/learn-git-practice (main)`. */
  path: string;
  command: string;
  output: string[];
}

export interface LabScene {
  /** The Lab's title, shown on the Step card. */
  title: string;
  /** The Step the picture runs, numbered from 1, and how many Steps the Lab has. */
  step: number;
  steps: number;
  /** The Step before, already run when the picture starts. */
  before: SceneCommand;
  /** The Step the picture types and runs. */
  current: SceneCommand;
  /** The first sentence of the Step's explanation, without Markdown, shown as the terminal's success note. */
  note: string;
  /** The prompt's directory once the Step has run (a Step can change it, e.g. `git switch` changes the branch). */
  nextPath: string;
}

/** How much fits the picture's terminal: characters per command line, per output line, and output lines. */
export const LIMITS = { line: 54, output: 64, lines: 3, note: 72 } as const;

/** `you@laptop:~/sample-app$` → `~/sample-app`; `you@laptop:~/repo (main)$` → `~/repo (main)`; `$` → `~`. */
export function promptPath(prompt: string): string {
  const afterHost = prompt.includes(':') ? prompt.slice(prompt.indexOf(':') + 1) : prompt;
  const path = afterHost.replace(/[$#>]\s*$/, '').trim();
  return path === '' ? '~' : path;
}

function outputLines(output: string): string[] {
  return output
    .replace(/\s+$/, '')
    .split('\n')
    .filter((line, i, all) => line.trim() !== '' || (i > 0 && i < all.length - 1));
}

/** The first sentence, with `code` marks and Markdown emphasis removed. */
export function firstSentence(text: string): string {
  const plain = text.replace(/[`*_]/g, '').replace(/\s+/g, ' ').trim();
  const match = plain.match(/^.*?[.!?](?=\s|$)/);
  return (match ? match[0] : plain).trim();
}

function fits(path: string, command: string, output: string[], minLines: number, maxLines: number): boolean {
  return (
    path.length + 3 + command.length <= LIMITS.line &&
    output.length >= minLines &&
    output.length <= maxLines &&
    output.every((line) => line.length <= LIMITS.output)
  );
}

/**
 * The first Step, in Lesson and Lab order, that fits the picture: its command and a one to three line output fit the
 * terminal, its explanation opens with a short sentence, and the Step before it in the same Lab fits too (it's shown
 * already run). A Step whose Step before printed something is preferred, so the terminal opens on real output; failing
 * that, one whose Step before printed nothing (a `cd`, say). Undefined when no Step fits, and the page shows no picture.
 */
export function pickLabScene(labs: readonly LabLike[]): LabScene | undefined {
  return findScene(labs, 'featured') ?? findScene(labs, 1) ?? findScene(labs, 0);
}

/**
 * Finds a Step: the one marked `featured` (which only needs a Step before it and one to four lines of output, since
 * its author chose it; long lines wrap or run off the picture's edge), or else the first that fits with the Step
 * before it printing at least `beforeLines` lines.
 */
function findScene(labs: readonly LabLike[], want: 'featured' | number): LabScene | undefined {
  for (const lab of labs) {
    // The prompt each Step is typed at: a Step's own `prompt` applies from the Step after it.
    let prompt = lab.prompt;
    const prompts = lab.steps.map((step) => {
      const at = prompt;
      if (step.prompt) prompt = step.prompt;
      return at;
    });
    const paths = prompts.map(promptPath);
    for (let i = 1; i < lab.steps.length; i++) {
      const prev = lab.steps[i - 1];
      const step = lab.steps[i];
      const prevPath = paths[i - 1];
      const path = paths[i];
      if (!prev || !step || prevPath === undefined || path === undefined) continue;
      const [prevCommand] = prev.accept;
      const [command] = step.accept;
      if (prevCommand === undefined || command === undefined) continue;
      const before = outputLines(prev.output);
      const output = outputLines(step.output);
      const note = firstSentence(step.explain);
      const ok =
        want === 'featured'
          ? step.featured === true && output.length >= 1 && output.length <= LIMITS.lines + 1
          : fits(prevPath, prevCommand, before, want, 2) &&
            fits(path, command, output, 1, LIMITS.lines) &&
            note.length <= LIMITS.note;
      if (ok) {
        return {
          title: lab.title,
          step: i + 1,
          steps: lab.steps.length,
          before: { path: prevPath, command: prevCommand, output: before.slice(0, LIMITS.lines) },
          current: { path, command, output },
          note,
          nextPath: promptPath(step.prompt ?? prompts[i] ?? lab.prompt),
        };
      }
    }
  }
  return undefined;
}
