/**
 * Subjects (PRD §5.9, ADR 0014): the top-level grouping of Courses. Pure helpers, so the rules can be
 * unit-tested without Astro. Course URLs never contain the Subject: `/courses/<course>/…`.
 */

export const subjectHref = (subject: string) => `/subjects/${subject}/`;

interface SubjectLike {
  id: string;
  data: { order: number };
}

interface CourseLike {
  id: string;
  data: { subject: string; topicTags: readonly string[] };
}

/**
 * Subjects that have at least one of the given (released) Courses, in Subject order, each with its own
 * Courses. A Subject with no released Course is left out, so it is hidden everywhere.
 */
export function visibleSubjects<S extends SubjectLike, C extends CourseLike>(
  subjects: readonly S[],
  releasedCourses: readonly C[],
): { subject: S; courses: C[] }[] {
  return [...subjects]
    .sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id))
    .map((subject) => ({ subject, courses: releasedCourses.filter((c) => c.data.subject === subject.id) }))
    .filter((s) => s.courses.length > 0);
}

/**
 * Courses in learning-path order: each Subject's Courses by their `order` (title breaks a tie), so a Subject lists
 * the Course to start with first and builds from there, rather than A–Z.
 */
export function byCourseOrder(a: CourseOrderLike, b: CourseOrderLike): number {
  return a.data.order - b.data.order || a.data.title.localeCompare(b.data.title, 'en-GB');
}

interface CourseOrderLike {
  data: { order: number; title: string };
}

/** Every Topic Tag used by the Courses, once each, in alphabetical order. */
export function topicTagsOf(courses: readonly CourseLike[]): string[] {
  return [...new Set(courses.flatMap((c) => c.data.topicTags))].sort((a, b) => a.localeCompare(b, 'en-GB'));
}

/** One link in a breadcrumb trail. The last one is the current page and has no link. */
export interface Crumb {
  label: string;
  href?: string;
}

/**
 * Home → Subject → Course → page, built from metadata. Pass only what is above the current page, plus the
 * current page's label; the current page is never a link.
 */
export function breadcrumbTrail(
  levels: { subject: { id: string; title: string }; course?: { id: string; title: string } },
  current?: string,
): Crumb[] {
  const trail: Crumb[] = [
    { label: 'Home', href: '/' },
    { label: levels.subject.title, href: subjectHref(levels.subject.id) },
  ];
  if (levels.course) trail.push({ label: levels.course.title, href: `/courses/${levels.course.id}/` });
  if (current) return [...trail, { label: current }];
  const last = trail.pop()!;
  return [...trail, { label: last.label }];
}

/**
 * The same trail for structured data (BaseLayout's `breadcrumbs`): without Home, which the layout adds,
 * and with the current page's own path, so search engines see the trail Learners see.
 */
export function structuredCrumbs(trail: readonly Crumb[], currentPath: string): { name: string; path: string }[] {
  return trail.slice(1).map((crumb) => ({ name: crumb.label, path: crumb.href ?? currentPath }));
}
