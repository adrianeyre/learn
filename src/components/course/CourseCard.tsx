import { ICONS } from '../../lib/icons';
import type { IconName } from '../../lib/icons';

/**
 * A Course on the home and Subject pages (PRD §5.2). Static. `learnFirst` are
 * its Recommended Courses, shown in the card's footer under the Lesson count
 * as "Good to learn … first" so a Learner can see what helps before they start (ADR 0018).
 * Nothing is locked.
 */
export interface CourseCardProps {
  id: string;
  href: string;
  title: string;
  summary: string;
  topicTags: readonly string[];
  lessonCount: number;
  learnFirst?: readonly { title: string; href: string }[];
}

export const courseSummaryId = (id: string) => `course-${id}-summary`;

const list = (titles: readonly string[]) =>
  titles.length <= 1 ? (titles[0] ?? '') : `${titles.slice(0, -1).join(', ')} and ${titles.at(-1)}`;

/** A decorative line icon from the site's set; the text beside it says what it means. */
function Icon({ name }: { name: IconName }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  );
}

export default function CourseCard({
  id,
  href,
  title,
  summary,
  topicTags,
  lessonCount,
  learnFirst = [],
}: CourseCardProps) {
  return (
    <li className="card course-card">
      <h3 className="card__title">
        <a href={href} className="card__link">
          {title}
        </a>
      </h3>
      <ul className="tags course-card__tags" aria-label="Topic Tags">
        {topicTags.map((tag) => (
          <li key={tag} className="tag">
            {tag}
          </li>
        ))}
      </ul>
      <p id={courseSummaryId(id)} className="course-card__summary">
        {summary}
      </p>
      <div className="course-card__footer">
        <p className="course-card__lessons">
          <Icon name="book" />
          <span>
            {lessonCount} {lessonCount === 1 ? 'Lesson' : 'Lessons'}
          </span>
        </p>
        {learnFirst.length > 0 ? (
          <p className="course-card__learn-first">
            <Icon name="route" />
            <span>
              Good to learn <strong>{list(learnFirst.map((c) => c.title))}</strong> first
            </span>
          </p>
        ) : null}
      </div>
    </li>
  );
}
