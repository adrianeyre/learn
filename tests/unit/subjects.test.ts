import { describe, expect, it } from 'vitest';
import {
  breadcrumbTrail,
  byCourseOrder,
  structuredCrumbs,
  subjectHref,
  topicTagsOf,
  visibleSubjects,
} from '../../src/lib/content/subjects';

/** Subjects (#143, PRD §5.9): which Subjects show, their Topic Tags, and breadcrumbs from metadata. */

const subject = (id: string, order: number) => ({ id, data: { order } });
const course = (id: string, subjectId: string, topicTags: string[]) => ({
  id,
  data: { subject: subjectId, topicTags },
});

describe('visibleSubjects', () => {
  it('hides a Subject with no released Course, and keeps Subject order', () => {
    const subjects = [subject('leadership-and-management', 2), subject('technology', 1), subject('cooking', 0)];
    const courses = [
      course('docker', 'technology', ['Containers']),
      course('coaching', 'leadership-and-management', ['People']),
    ];
    const visible = visibleSubjects(subjects, courses);
    expect(visible.map((s) => s.subject.id)).toEqual(['technology', 'leadership-and-management']);
    expect(visible[0]!.courses.map((c) => c.id)).toEqual(['docker']);
    expect(visible[1]!.courses.map((c) => c.id)).toEqual(['coaching']);
  });

  it('shows nothing when no Course is released', () => {
    expect(visibleSubjects([subject('technology', 1)], [])).toEqual([]);
  });
});

describe('topicTagsOf', () => {
  it('lists every Topic Tag once, alphabetically', () => {
    const courses = [
      course('kafka', 'technology', ['Streaming']),
      course('docker', 'technology', ['Containers', 'DevOps']),
      course('k8s', 'technology', ['Containers', 'Orchestration']),
    ];
    expect(topicTagsOf(courses)).toEqual(['Containers', 'DevOps', 'Orchestration', 'Streaming']);
  });
});

describe('breadcrumbTrail', () => {
  const technology = { id: 'technology', title: 'Technology' };
  const kafka = { id: 'kafka', title: 'Kafka' };

  it('goes Home → Subject → Course → Lesson, and only the current page has no link', () => {
    expect(breadcrumbTrail({ subject: technology, course: kafka }, 'Producers')).toEqual([
      { label: 'Home', href: '/' },
      { label: 'Technology', href: '/subjects/technology/' },
      { label: 'Kafka', href: '/courses/kafka/' },
      { label: 'Producers' },
    ]);
  });

  it('makes the Course the current page on a Course page', () => {
    expect(breadcrumbTrail({ subject: technology, course: kafka })).toEqual([
      { label: 'Home', href: '/' },
      { label: 'Technology', href: '/subjects/technology/' },
      { label: 'Kafka' },
    ]);
  });

  it('makes the Subject the current page on a Subject page', () => {
    expect(breadcrumbTrail({ subject: technology })).toEqual([{ label: 'Home', href: '/' }, { label: 'Technology' }]);
  });

  it('keeps Course URLs flat: no Subject segment (ADR 0014)', () => {
    const trail = breadcrumbTrail({ subject: technology, course: kafka }, 'Producers');
    expect(trail[2]!.href).toBe('/courses/kafka/');
    expect(trail[2]!.href).not.toContain('technology');
    expect(subjectHref('leadership-and-management')).toBe('/subjects/leadership-and-management/');
  });

  it('gives structured data the same trail, without Home and with the current page path', () => {
    const trail = breadcrumbTrail({ subject: technology, course: kafka }, 'Producers');
    expect(structuredCrumbs(trail, '/courses/kafka/producers/')).toEqual([
      { name: 'Technology', path: '/subjects/technology/' },
      { name: 'Kafka', path: '/courses/kafka/' },
      { name: 'Producers', path: '/courses/kafka/producers/' },
    ]);
  });
});

describe('byCourseOrder', () => {
  const ordered = (order: number, title: string) => ({ data: { order, title } });

  it('lists Courses in learning-path order, not A–Z', () => {
    const courses = [ordered(3, 'Kafka'), ordered(1, 'The Command Line'), ordered(2, 'Docker')];
    expect([...courses].sort(byCourseOrder).map((c) => c.data.title)).toEqual(['The Command Line', 'Docker', 'Kafka']);
  });

  it('breaks a tie by title', () => {
    const courses = [ordered(1, 'Git'), ordered(1, 'Docker')];
    expect([...courses].sort(byCourseOrder).map((c) => c.data.title)).toEqual(['Docker', 'Git']);
  });
});
