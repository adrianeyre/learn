import { describe, expect, it } from 'vitest';
import {
  checkConnections,
  checkOrder,
  checkPlacements,
  hasConnection,
  moveItem,
  startingOrder,
  toggleConnection,
} from '../../src/lib/challenge/logic';
import { seededRandom } from '../../src/lib/quiz/shuffle';

describe('Put-in-order', () => {
  const correct = ['status', 'add', 'commit'];

  it('never starts in the correct order', () => {
    const random = seededRandom(5);
    for (let i = 0; i < 200; i++) {
      const start = startingOrder(correct, random);
      expect([...start].sort()).toEqual([...correct].sort());
      expect(start).not.toEqual(correct);
    }
  });

  it('moves items up and down', () => {
    expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
    expect(moveItem(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c']);
    expect(moveItem(['a', 'b', 'c'], 0, -1)).toEqual(['a', 'b', 'c']);
    expect(moveItem(['a', 'b', 'c'], 2, 3)).toEqual(['a', 'b', 'c']);
  });

  it('checks which items are in the right place', () => {
    expect(checkOrder(['status', 'commit', 'add'], correct)).toEqual({
      inPlace: [true, false, false],
      correctCount: 1,
      solved: false,
    });
    expect(checkOrder(correct, correct).solved).toBe(true);
  });
});

describe('Drag-to-place', () => {
  const items = [
    { id: 'pod-1', target: 'node-a' },
    { id: 'pod-2', target: 'node-b' },
  ];

  it('is solved only when every item is on its target', () => {
    expect(checkPlacements(items, {})).toMatchObject({ placed: 0, allPlaced: false, solved: false });
    expect(checkPlacements(items, { 'pod-1': 'node-a' })).toMatchObject({ correctCount: 1, solved: false });
    expect(checkPlacements(items, { 'pod-1': 'node-b', 'pod-2': 'node-b' })).toMatchObject({
      correct: [false, true],
      allPlaced: true,
      solved: false,
    });
    expect(checkPlacements(items, { 'pod-1': 'node-a', 'pod-2': 'node-b' }).solved).toBe(true);
  });
});

describe('Connect', () => {
  const expected = [
    ['service', 'pod-1'],
    ['service', 'pod-2'],
  ] as const;

  it('adds and removes connections', () => {
    let c = toggleConnection([], ['service', 'pod-1']);
    expect(hasConnection(c, ['service', 'pod-1'])).toBe(true);
    c = toggleConnection(c, ['service', 'pod-1']);
    expect(c).toEqual([]);
  });

  it('is solved only with every correct connection and no wrong ones', () => {
    expect(checkConnections([['service', 'pod-1']], expected)).toEqual({
      correct: 1,
      wrong: 0,
      missing: 1,
      solved: false,
    });
    expect(checkConnections([...expected, ['service', 'db']], expected)).toMatchObject({ wrong: 1, solved: false });
    expect(checkConnections([...expected], expected).solved).toBe(true);
  });
});
