import { useProgress } from '../../lib/progress/useProgress';
import { courseQuizId } from '../../lib/quiz/scoring';

/**
 * A Course's progress on its page (PRD §6.4, §9.1): Lessons completed, the
 * Course Quiz best score, points earned in this Course, and whether it is a
 * Completed Course. Status is given in text with an icon, never colour alone.
 */
export default function CourseProgress({ course, lessons }: { course: string; lessons: string[] }) {
  const progress = useProgress();
  const done = lessons.filter((l) => progress.completedLessons.includes(l)).length;
  const best = progress.bestScores[courseQuizId(course)];
  const inCourse = (key: string) => key === courseQuizId(course) || key.startsWith(`${course}/`);
  const points = [...Object.entries(progress.quizPoints), ...Object.entries(progress.challengePoints)]
    .filter(([key]) => inCourse(key))
    .reduce((sum, [, value]) => sum + value, 0);
  const completed = progress.completedCourses.includes(course);
  return (
    <div className="course-progress">
      <p className="course-progress__status">
        {completed ? (
          <>
            <span aria-hidden="true">🏆 </span>Completed Course
          </>
        ) : (
          <>
            <span aria-hidden="true">○ </span>Not completed yet: complete every Lesson and pass the Course Quiz.
          </>
        )}
      </p>
      <dl className="progress-summary">
        <div>
          <dt>Lessons completed</dt>
          <dd>
            {done} / {lessons.length}
          </dd>
        </div>
        <div>
          <dt>Course Quiz best</dt>
          <dd>{best === undefined ? 'Not taken' : `${best}%`}</dd>
        </div>
        <div>
          <dt>Points</dt>
          <dd>{points}</dd>
        </div>
      </dl>
    </div>
  );
}
