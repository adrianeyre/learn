import { useProgress } from '../../lib/progress/useProgress';

/**
 * The Course Quiz is always available (PRD §6.2); this notes which Lessons
 * are not yet completed, as a gentle hint rather than a lock.
 */
export default function IncompleteLessons({ lessons }: { lessons: { id: string; title: string; href: string }[] }) {
  const { completedLessons } = useProgress();
  const remaining = lessons.filter((l) => !completedLessons.includes(l.id));
  if (remaining.length === 0) {
    return (
      <p className="notice">
        <span aria-hidden="true">🎉 </span>You’ve completed every Lesson in this Course.
      </p>
    );
  }
  return (
    <div className="notice">
      <p>You can take the Course Quiz at any time. These Lessons aren’t completed yet:</p>
      <ul>
        {remaining.map((l) => (
          <li key={l.id}>
            <a href={l.href}>{l.title}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
