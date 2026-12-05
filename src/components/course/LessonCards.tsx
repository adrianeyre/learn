import { useProgress } from '../../lib/progress/useProgress';

export interface LessonCardData {
  /** `<course>/<lesson>` */
  id: string;
  href: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  number: number;
}

/**
 * The Course page's Lesson grid (PRD §5.1). Every Lesson is a plain link, so
 * nothing is ever locked; completion comes from Progress and is shown with an
 * icon and text, never colour alone.
 */
export default function LessonCards({ lessons }: { lessons: LessonCardData[] }) {
  const { completedLessons } = useProgress();
  const done = new Set(completedLessons);
  return (
    <ol className="card-grid lesson-cards">
      {lessons.map((lesson) => {
        const completed = done.has(lesson.id);
        return (
          <li key={lesson.id} className="card lesson-card" data-completed={completed || undefined}>
            <p className="card__eyebrow">Lesson {lesson.number}</p>
            <h3 className="card__title">
              <a href={lesson.href} className="card__link">
                {lesson.title}
              </a>
            </h3>
            <p id={`lesson-${lesson.id.replace('/', '-')}-description`}>{lesson.description}</p>
            <p className="card__meta">
              <span>
                <span aria-hidden="true">⏱ </span>
                {lesson.estimatedMinutes} min
              </span>
              <span className="lesson-card__status">
                {completed ? (
                  <>
                    <span aria-hidden="true">✓ </span>Completed
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">○ </span>Not completed yet
                  </>
                )}
              </span>
            </p>
          </li>
        );
      })}
    </ol>
  );
}
