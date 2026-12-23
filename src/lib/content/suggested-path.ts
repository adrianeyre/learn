/**
 * Derives a Suggested Path (PRD §5.2) from Recommended Courses: the longest
 * chain A → B → C where each Course recommends the one before it. Only the
 * Courses passed in are considered (callers pass released Courses of one
 * Subject). Returns an empty list when no chain of two or more exists.
 */
export interface PathCourse {
  id: string;
  recommendedCourses: readonly string[];
}

export function suggestedPath(courses: readonly PathCourse[]): string[] {
  const ids = new Set(courses.map((c) => c.id));
  const order = new Map(courses.map((c, i) => [c.id, i]));
  // next[a] = Courses that recommend a, i.e. come after it on a path.
  const next = new Map<string, string[]>(courses.map((c) => [c.id, []]));
  for (const course of courses) {
    for (const before of course.recommendedCourses) {
      if (ids.has(before) && before !== course.id) next.get(before)!.push(course.id);
    }
  }

  const memo = new Map<string, string[]>();
  const visiting = new Set<string>();

  function longestFrom(id: string): string[] {
    const cached = memo.get(id);
    if (cached) return cached;
    if (visiting.has(id)) return []; // a cycle in the data; stop here
    visiting.add(id);
    let best: string[] = [];
    const successors = [...(next.get(id) ?? [])].sort((a, b) => order.get(a)! - order.get(b)!);
    for (const successor of successors) {
      const path = longestFrom(successor);
      if (path.length > best.length) best = path;
    }
    visiting.delete(id);
    const result = [id, ...best];
    memo.set(id, result);
    return result;
  }

  let best: string[] = [];
  for (const course of courses) {
    const path = longestFrom(course.id);
    if (path.length > best.length) best = path;
  }
  return best.length >= 2 ? best : [];
}

/**
 * Every Suggested Path in a Subject (PRD §5.2): one for each chain from a Course
 * that recommends nothing in the Subject, through each Course that recommends the
 * one before, to a Course nothing recommends. Longest first, then in the order the
 * Courses are passed in. Chains of one Course are left out (see `startingPoints`).
 * If the data has a cycle with no start, falls back to the single longest chain.
 */
export function suggestedPaths(courses: readonly PathCourse[]): string[][] {
  const ids = new Set(courses.map((c) => c.id));
  const order = new Map(courses.map((c, i) => [c.id, i]));
  const next = new Map<string, string[]>(courses.map((c) => [c.id, []]));
  const hasBefore = new Set<string>();
  const recs = new Map(
    courses.map((c) => [c.id, c.recommendedCourses.filter((before) => ids.has(before) && before !== c.id)]),
  );
  // Everything a Course comes after, directly or through other Courses.
  const ancestors = (id: string, seen = new Set<string>()): Set<string> => {
    for (const before of recs.get(id) ?? []) {
      if (!seen.has(before)) {
        seen.add(before);
        ancestors(before, seen);
      }
    }
    return seen;
  };
  for (const course of courses) {
    const direct = recs.get(course.id)!;
    for (const before of direct) {
      // Skip a shortcut: Managing Performance recommends Becoming a Manager and Difficult Conversations, but its path
      // only needs Difficult Conversations → Managing Performance, as Becoming a Manager already comes before that.
      if (direct.some((other) => other !== before && ancestors(other).has(before))) continue;
      next.get(before)!.push(course.id);
      hasBefore.add(course.id);
    }
  }
  for (const list of next.values()) list.sort((a, b) => order.get(a)! - order.get(b)!);

  const paths: string[][] = [];
  const walk = (path: string[]) => {
    const last = path[path.length - 1]!;
    const successors = next.get(last)!.filter((id) => !path.includes(id));
    if (successors.length === 0) {
      if (path.length >= 2) paths.push(path);
      return;
    }
    for (const successor of successors) walk([...path, successor]);
  };
  for (const course of courses) if (!hasBefore.has(course.id)) walk([course.id]);

  if (paths.length === 0) {
    const longest = suggestedPath(courses);
    return longest.length ? [longest] : [];
  }
  // A stable sort keeps paths of equal length in Course order.
  return paths.sort((a, b) => b.length - a.length);
}

/**
 * Courses to start with on their own (PRD §5.2): Courses that recommend nothing in
 * the Subject and that no Course in the Subject recommends, so they are on no
 * Suggested Path. Only shown when the Subject has at least one Suggested Path.
 */
export function startingPoints(courses: readonly PathCourse[]): string[] {
  const ids = new Set(courses.map((c) => c.id));
  const linked = new Set<string>();
  for (const course of courses) {
    for (const before of course.recommendedCourses) {
      if (ids.has(before) && before !== course.id) {
        linked.add(before);
        linked.add(course.id);
      }
    }
  }
  return linked.size ? courses.map((c) => c.id).filter((id) => !linked.has(id)) : [];
}

/**
 * Suggested Paths that lead into a Subject from others (PRD §5.2): for each of the Subject's Courses whose Recommended
 * Courses are all in other Subjects, every chain that ends at it, such as How LLMs Work → Building with LLMs →
 * AI Agents & Tool Use → LangGraph. A Course that recommends any Course in its own Subject is already on a path there.
 */
export function pathsFromOtherSubjects(own: readonly PathCourse[], all: readonly PathCourse[]): string[][] {
  const byId = new Map(all.map((c) => [c.id, c]));
  return own
    .filter((c) => comesFromElsewhere(c, own, all))
    .flatMap((course) => {
      const needed = new Set([course.id]);
      for (const id of needed) {
        for (const before of byId.get(id)?.recommendedCourses ?? []) if (byId.has(before)) needed.add(before);
      }
      return suggestedPaths(all.filter((c) => needed.has(c.id))).filter((path) => path.at(-1) === course.id);
    });
}

/** True when a Course recommends Courses, and every one of them is in another Subject. */
export function comesFromElsewhere(
  course: PathCourse,
  own: readonly PathCourse[],
  all: readonly PathCourse[],
): boolean {
  const known = course.recommendedCourses.filter((id) => id !== course.id && all.some((c) => c.id === id));
  return known.length > 0 && !known.some((id) => own.some((c) => c.id === id));
}
