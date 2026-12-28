import type { ScenarioChallengeData, ScenarioOptionData } from '../content/schemas';

/**
 * The Options on a Scenario's best path: a `best` Option at every decision (the one with the longer best path after it,
 * where a decision has several). On its own, with nothing to import, so the video recorder can use it too.
 */
export function bestPath(scenario: Pick<ScenarioChallengeData, 'nodes'>): ScenarioOptionData[] {
  const nodes = new Map(scenario.nodes.map((n) => [n.id, n]));
  const memo = new Map<string, ScenarioOptionData[]>();
  const visiting = new Set<string>();
  const from = (id: string): ScenarioOptionData[] => {
    const known = memo.get(id);
    if (known) return known;
    const node = nodes.get(id);
    if (!node?.options || visiting.has(id)) return [];
    visiting.add(id);
    let longest: ScenarioOptionData[] = [];
    for (const option of node.options) {
      if (option.grade !== 'best') continue;
      const path = [option, ...from(option.next)];
      if (path.length > longest.length) longest = path;
    }
    visiting.delete(id);
    memo.set(id, longest);
    return longest;
  };
  return scenario.nodes[0] ? from(scenario.nodes[0].id) : [];
}
