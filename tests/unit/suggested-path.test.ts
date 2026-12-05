import { describe, expect, it } from 'vitest';
import { startingPoints, suggestedPath, suggestedPaths } from '../../src/lib/content/suggested-path';

describe('suggestedPath', () => {
  it('derives Docker → Kubernetes Fundamentals → Kubernetes in the Cloud from Recommended Courses', () => {
    const courses = [
      { id: 'docker', recommendedCourses: [] },
      { id: 'git', recommendedCourses: [] },
      { id: 'kafka', recommendedCourses: ['docker'] },
      { id: 'kubernetes-cloud', recommendedCourses: ['kubernetes-fundamentals'] },
      { id: 'kubernetes-fundamentals', recommendedCourses: ['docker'] },
    ];
    expect(suggestedPath(courses)).toEqual(['docker', 'kubernetes-fundamentals', 'kubernetes-cloud']);
  });

  it('returns nothing when there is no chain of two or more', () => {
    expect(suggestedPath([{ id: 'docker', recommendedCourses: [] }])).toEqual([]);
  });

  it('ignores Courses that are not passed in (e.g. unreleased)', () => {
    expect(suggestedPath([{ id: 'kafka', recommendedCourses: ['docker'] }])).toEqual([]);
  });

  it('survives a cycle in the data', () => {
    const path = suggestedPath([
      { id: 'a', recommendedCourses: ['b'] },
      { id: 'b', recommendedCourses: ['a'] },
    ]);
    expect(path.length).toBe(2);
  });
});

describe('suggestedPaths and startingPoints (#353)', () => {
  // Leadership & Management with Courses 13–20: most recommend Becoming a Manager, two go through Difficult Conversations.
  const leadership = [
    { id: 'becoming-a-manager', recommendedCourses: [] },
    { id: 'building-high-performing-teams', recommendedCourses: ['becoming-a-manager'] },
    { id: 'difficult-conversations', recommendedCourses: ['becoming-a-manager'] },
    { id: 'hiring-and-onboarding', recommendedCourses: ['becoming-a-manager'] },
    { id: 'leading-through-change', recommendedCourses: ['becoming-a-manager', 'difficult-conversations'] },
    { id: 'managing-performance', recommendedCourses: ['becoming-a-manager', 'difficult-conversations'] },
    { id: 'running-great-meetings', recommendedCourses: [] },
  ];

  it('gives one path to every Course, longest first, each after the Courses it recommends', () => {
    expect(suggestedPaths(leadership)).toEqual([
      ['becoming-a-manager', 'difficult-conversations', 'leading-through-change'],
      ['becoming-a-manager', 'difficult-conversations', 'managing-performance'],
      ['becoming-a-manager', 'building-high-performing-teams'],
      ['becoming-a-manager', 'hiring-and-onboarding'],
    ]);
  });

  it('lists a Course that recommends nothing and is on no path as a Course to start with', () => {
    expect(startingPoints(leadership)).toEqual(['running-great-meetings']);
  });

  it('has no starting points when there is no Suggested Path at all', () => {
    expect(startingPoints([{ id: 'docker', recommendedCourses: [] }])).toEqual([]);
    expect(suggestedPaths([{ id: 'docker', recommendedCourses: [] }])).toEqual([]);
  });

  it('falls back to the longest chain when a cycle leaves no start', () => {
    const paths = suggestedPaths([
      { id: 'a', recommendedCourses: ['b'] },
      { id: 'b', recommendedCourses: ['a'] },
    ]);
    expect(paths).toHaveLength(1);
    expect(paths[0]).toHaveLength(2);
  });
});
