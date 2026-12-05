import { normaliseCommand } from '../content/schemas';
import type { LabData } from '../content/schemas';

/**
 * The Terminal Lab engine: a pure function from (Lab, position, typed command)
 * to what the pretend terminal prints next. The React component only renders
 * the transcript and keeps the state; everything a Learner can type is
 * decided here so it can be unit tested.
 */

export interface LabState {
  /** Index of the Lab Step the Learner is on; `steps.length` once finished. */
  step: number;
  /** Wrong tries on the current Step; the hint appears by itself after two. */
  wrong: number;
  /** The prompt shown before the next command. */
  prompt: string;
}

/** One block of the transcript, rendered in order. */
export type TranscriptEntry =
  | { kind: 'command'; prompt: string; text: string }
  /** What the pretend tool printed. */
  | { kind: 'output'; text: string }
  /** The site talking: explanations, hints, nudges. Never shown as tool output. */
  | { kind: 'note'; tone: 'success' | 'hint' | 'error' | 'info'; text: string }
  | { kind: 'clear' };

export interface LabResponse {
  state: LabState;
  entries: TranscriptEntry[];
  /** True when this command finished the last Step. */
  completed: boolean;
}

/** After this many wrong tries the hint is shown without being asked for. */
export const AUTO_HINT_AFTER = 2;

export function initialState(lab: LabData): LabState {
  return { step: 0, wrong: 0, prompt: lab.prompt };
}

export function isFinished(lab: LabData, state: LabState): boolean {
  return state.step >= lab.steps.length;
}

/** True when `input` is one of the accepted spellings. */
export function matches(accept: readonly string[], input: string): boolean {
  const typed = normaliseCommand(input);
  return accept.some((a) => normaliseCommand(a) === typed);
}

const HELP =
  'Read the guide above the terminal, then type the command it shows and press Enter. Special commands: `hint` (extra help), `help` (this message), `clear` (clear the screen). "Show me" fills the command in for you.';

/** First word of a command, e.g. `docker` from `docker run …`. */
function tool(input: string): string {
  return normaliseCommand(input).split(' ')[0] ?? '';
}

export function respond(lab: LabData, state: LabState, input: string): LabResponse {
  const typed = normaliseCommand(input);
  const echo: TranscriptEntry = { kind: 'command', prompt: state.prompt, text: input.trim() };
  const current = lab.steps[state.step];

  if (typed === '') return { state, entries: [echo], completed: false };

  if (typed === 'clear') return { state, entries: [{ kind: 'clear' }], completed: false };

  if (typed === 'help') {
    const task = current ? ` Your task: ${current.task}` : '';
    return { state, entries: [echo, { kind: 'note', tone: 'info', text: HELP + task }], completed: false };
  }

  if (typed === 'hint') {
    const text = current ? current.hint : 'You have finished this Lab. Use "Start again" to have another go.';
    return { state, entries: [echo, { kind: 'note', tone: 'hint', text }], completed: false };
  }

  if (current && matches(current.accept, input)) {
    const entries: TranscriptEntry[] = [echo];
    if (current.output.trim() !== '') entries.push({ kind: 'output', text: current.output.replace(/\n+$/, '') });
    entries.push({ kind: 'note', tone: 'success', text: current.explain });
    const next: LabState = { step: state.step + 1, wrong: 0, prompt: current.prompt ?? state.prompt };
    const completed = next.step >= lab.steps.length;
    return { state: next, entries, completed };
  }

  const extra = lab.extras.find((e) => matches(e.accept, input));
  if (extra) {
    const entries: TranscriptEntry[] = [echo];
    if (extra.output.trim() !== '') entries.push({ kind: 'output', text: extra.output.replace(/\n+$/, '') });
    return { state, entries, completed: false };
  }

  if (!current) {
    return {
      state,
      entries: [
        echo,
        { kind: 'note', tone: 'info', text: 'You have finished this Lab. Use "Start again" to have another go.' },
      ],
      completed: false,
    };
  }

  const wrong = state.wrong + 1;
  const expected = current.accept[0] ?? '';
  const sameTool = tool(input) === tool(expected);
  const nudge = sameTool
    ? `Nearly: check the spelling and spacing. This Step needs \`${expected}\`.`
    : `That isn't the command for this Step. Type \`${expected}\` (or press "Show me" to fill it in).`;
  const entries: TranscriptEntry[] = [echo, { kind: 'note', tone: 'error', text: nudge }];
  if (wrong >= AUTO_HINT_AFTER) entries.push({ kind: 'note', tone: 'hint', text: `Hint: ${current.hint}` });
  return { state: { ...state, wrong }, entries, completed: false };
}
