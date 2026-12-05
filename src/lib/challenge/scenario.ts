import type { ScenarioChallengeData, ScenarioGrade, ScenarioNodeData, ScenarioOutcome } from '../content/schemas';
import { scorePercent, starRating } from '../quiz/scoring';

/**
 * The Scenario Challenge (ADR 0019): a short branching conversation. Pure functions, so the build-time
 * rules and the scoring are unit tested and the component only handles input.
 *
 * A Scenario starts at its first node. Each decision node offers 2–4 Options; each Option leads to another
 * node, until an ending. Branches may rejoin (a node may have several parents), but never loop.
 */

/** No path may ask the Learner for more than this many decisions. */
export const MAX_DECISIONS = 5;
export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 4;

/** Points for each choice: best = 2, okay = 1, poor = 0. */
export const GRADE_POINTS: Record<ScenarioGrade, number> = { best: 2, okay: 1, poor: 0 };

export const GRADE_LABEL: Record<ScenarioGrade, string> = { best: 'Best', okay: 'Okay', poor: 'Poor' };
export const OUTCOME_LABEL: Record<ScenarioOutcome, string> = {
  good: 'A good ending',
  mixed: 'A mixed ending',
  poor: 'A poor ending',
};

type ScenarioLike = Pick<ScenarioChallengeData, 'nodes'>;

export interface ScenarioViolation {
  /** The node that breaks the rule, where there is one. */
  node?: string;
  message: string;
}

/**
 * Every graph rule a Scenario must keep (ADR 0019, PRD §13.1): every `next` names a node, every node can be
 * reached from the start, there are no loops, every path ends, every decision has 2–4 Options with at least
 * one `best`, and no path is more than 5 decisions deep.
 */
export function checkScenario(scenario: ScenarioLike): ScenarioViolation[] {
  const violations: ScenarioViolation[] = [];
  const nodes = new Map<string, ScenarioNodeData>();
  for (const node of scenario.nodes) if (!nodes.has(node.id)) nodes.set(node.id, node);
  const start = scenario.nodes[0];
  if (!start) return [{ message: 'has no nodes' }];

  for (const node of nodes.values()) {
    if (!node.options && !node.ending) {
      violations.push({ node: node.id, message: 'has neither options nor an ending, so the path never ends' });
    }
    if (!node.options) continue;
    if (node.options.length < MIN_OPTIONS || node.options.length > MAX_OPTIONS) {
      violations.push({
        node: node.id,
        message: `needs ${MIN_OPTIONS}–${MAX_OPTIONS} Options (found ${node.options.length})`,
      });
    }
    if (!node.options.some((o) => o.grade === 'best')) {
      violations.push({ node: node.id, message: 'is a decision with no best Option; grade one Option best' });
    }
    const texts = node.options.map((o) => o.text);
    if (new Set(texts).size !== texts.length) {
      violations.push({ node: node.id, message: 'has two Options with the same text' });
    }
    for (const option of node.options) {
      if (!nodes.has(option.next)) {
        violations.push({ node: node.id, message: `has an Option whose next, "${option.next}", is not a node` });
      }
    }
  }

  // Walk every path from the start: find loops and the deepest path, and note which nodes are reached.
  const reached = new Set<string>();
  const onPath = new Set<string>();
  const depth = new Map<string, number>();
  const loops = new Set<string>();

  /** The most decisions on any path from `id` to an ending (memoised; branches may rejoin). */
  const deepest = (id: string): number => {
    const known = depth.get(id);
    if (known !== undefined) return known;
    const node = nodes.get(id);
    if (!node) return 0;
    reached.add(id);
    if (onPath.has(id)) {
      loops.add(id);
      return 0;
    }
    onPath.add(id);
    let below = 0;
    for (const option of node.options ?? []) below = Math.max(below, deepest(option.next));
    onPath.delete(id);
    const result = (node.options ? 1 : 0) + below;
    depth.set(id, result);
    return result;
  };
  const longest = deepest(start.id);

  for (const id of loops) {
    violations.push({ node: id, message: 'can be reached again from a later choice, which makes a loop' });
  }
  if (longest > MAX_DECISIONS) {
    violations.push({
      message: `has a path ${longest} decisions deep; keep every path to at most ${MAX_DECISIONS} decisions`,
    });
  }
  for (const node of nodes.values()) {
    if (!reached.has(node.id)) {
      violations.push({ node: node.id, message: `can't be reached from the start, "${start.id}"` });
    }
  }
  return violations;
}

/**
 * The points on the best path: the path that takes a `best` Option at every decision (the higher-scoring one where
 * a decision has several). Scores are divided by this. A longer detour can score more, so scores are capped at 100%.
 */
export function bestPathPoints(scenario: ScenarioLike): number {
  const nodes = new Map(scenario.nodes.map((n) => [n.id, n]));
  const memo = new Map<string, number>();
  const visiting = new Set<string>();
  const best = (id: string): number => {
    const known = memo.get(id);
    if (known !== undefined) return known;
    const node = nodes.get(id);
    if (!node?.options || visiting.has(id)) return 0;
    visiting.add(id);
    const bestOptions = node.options.filter((o) => o.grade === 'best');
    const result = Math.max(0, ...bestOptions.map((o) => GRADE_POINTS.best + best(o.next)));
    visiting.delete(id);
    memo.set(id, result);
    return result;
  };
  return scenario.nodes[0] ? best(scenario.nodes[0].id) : 0;
}

/** One entry in the conversation so far: a line someone said, or the Learner's choice and its feedback. */
export type TranscriptEntry =
  | { kind: 'line'; node: string; speaker: string; text: string }
  | { kind: 'choice'; node: string; text: string; grade: ScenarioGrade; feedback: string };

export interface ScenarioState {
  transcript: TranscriptEntry[];
  /** The node whose Options are on offer now, or the ending node once finished. */
  node: ScenarioNodeData;
  /** Set once the conversation has reached an ending. */
  ending?: { outcome: ScenarioOutcome; text: string };
  /** The Learner's last choice, for showing its grade and feedback. */
  last?: Extract<TranscriptEntry, { kind: 'choice' }>;
  earned: number;
  possible: number;
  /** Earned as a percentage of the best path, at most 100. */
  percent: number;
  stars: 1 | 2 | 3;
  decisions: number;
}

/**
 * Plays a Scenario: given the index of each Option chosen so far, returns the transcript, the current node or
 * ending, and the score. Throws on a choice that isn't on offer, so a bug can't silently skip a decision.
 */
export function playScenario(scenario: ScenarioChallengeData, choices: readonly number[]): ScenarioState {
  const nodes = new Map(scenario.nodes.map((n) => [n.id, n]));
  let node = scenario.nodes[0];
  if (!node) throw new Error(`Scenario "${scenario.id}" has no nodes`);
  const transcript: TranscriptEntry[] = [{ kind: 'line', node: node.id, speaker: node.speaker, text: node.text }];
  let earned = 0;
  let last: ScenarioState['last'];

  for (const [i, choice] of choices.entries()) {
    const option = node.options?.[choice];
    if (!option) {
      throw new RangeError(`Scenario "${scenario.id}": choice ${i + 1} (${choice}) isn't an Option at "${node.id}"`);
    }
    last = { kind: 'choice', node: node.id, text: option.text, grade: option.grade, feedback: option.feedback };
    transcript.push(last);
    earned += GRADE_POINTS[option.grade];
    const next = nodes.get(option.next);
    if (!next) throw new Error(`Scenario "${scenario.id}": "${option.next}" is not a node`);
    node = next;
    transcript.push({ kind: 'line', node: node.id, speaker: node.speaker, text: node.text });
  }

  const possible = bestPathPoints(scenario);
  const percent = Math.min(100, possible === 0 ? 100 : scorePercent(earned, possible));
  return {
    transcript,
    node,
    ...(node.ending ? { ending: node.ending } : {}),
    ...(last ? { last } : {}),
    earned,
    possible,
    percent,
    stars: starRating(percent),
    decisions: choices.length,
  };
}

/** Points a finished Scenario earns: its share of the Challenge's points, by the score. */
export function scenarioPoints(points: number, percent: number): number {
  return Math.round((points * Math.max(0, Math.min(100, percent))) / 100);
}
