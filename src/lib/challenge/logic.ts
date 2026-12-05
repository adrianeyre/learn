import { shuffle } from '../quiz/shuffle';
import type { Random } from '../quiz/shuffle';

/**
 * Challenge rules (PRD §5.5): pure functions shared by the three Challenge
 * types, so the scoring is unit tested and the components only handle input.
 */

// ── Put-in-order ────────────────────────────────────────────────────────────

/** A shuffled starting order that is never already correct. */
export function startingOrder(correct: readonly string[], random: Random = Math.random): string[] {
  if (correct.length < 2) return [...correct];
  const result = shuffle(correct, random);
  if (result.every((item, i) => item === correct[i])) {
    // Rotate by one: still a fair puzzle, and guaranteed different.
    return [...result.slice(1), result[0]!];
  }
  return result;
}

/** A small stable hash (FNV-1a), e.g. to seed a Challenge's first shuffle. */
export function hashString(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Moves the item at `from` to `to`, returning a new list. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  if (from < 0 || from >= list.length || to < 0 || to >= list.length || from === to) return [...list];
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
}

export function checkOrder(current: readonly string[], correct: readonly string[]) {
  const inPlace = current.map((item, i) => item === correct[i]);
  return { inPlace, correctCount: inPlace.filter(Boolean).length, solved: inPlace.every(Boolean) };
}

// ── Drag-to-place ───────────────────────────────────────────────────────────

/** Item id → target id it has been placed on (missing means not placed yet). */
export type Placements = Readonly<Record<string, string>>;

export function checkPlacements(items: readonly { id: string; target: string }[], placements: Placements) {
  const correct = items.map((item) => placements[item.id] === item.target);
  const placed = items.filter((item) => placements[item.id] !== undefined).length;
  return {
    correct,
    correctCount: correct.filter(Boolean).length,
    placed,
    allPlaced: placed === items.length,
    solved: correct.every(Boolean),
  };
}

// ── Connect ─────────────────────────────────────────────────────────────────

export type Connection = readonly [from: string, to: string];

const key = ([a, b]: Connection) => `${a}>${b}`;

/** Adds the connection if it isn't there, or removes it if it is. */
export function toggleConnection(connections: readonly Connection[], connection: Connection): Connection[] {
  const k = key(connection);
  return connections.some((c) => key(c) === k) ? connections.filter((c) => key(c) !== k) : [...connections, connection];
}

export function hasConnection(connections: readonly Connection[], connection: Connection): boolean {
  return connections.some((c) => key(c) === key(connection));
}

export function checkConnections(current: readonly Connection[], expected: readonly Connection[]) {
  const wanted = new Set(expected.map(key));
  const correct = current.filter((c) => wanted.has(key(c))).length;
  const wrong = current.length - correct;
  const missing = expected.length - correct;
  return { correct, wrong, missing, solved: wrong === 0 && missing === 0 };
}
