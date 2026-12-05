import { useId, useState } from 'react';
import { allBadges, earnedBadgeIds } from '../../lib/progress/badges';
import type { Badge, BadgeCourse, BadgeTier } from '../../lib/progress/badges';
import { useProgress } from '../../lib/progress/useProgress';
import Badge3D from './Badge3D';

/**
 * Every Badge there is, as 3D medals (PRD §9.1). Earned Badges are in full
 * colour; the rest are greyscale and dulled, with how to earn them. Status is
 * always given in text ("Earned" / "Not earned yet"), never by colour alone.
 *
 * On a Course page (`course` set) it lists the Milestone Badges and that
 * Course's Badge; on the Progress page it lists them all, grouped by Subject,
 * with a filter.
 */

type Filter = 'all' | 'earned' | 'locked';

const TIER_LABELS: Record<BadgeTier, string> = {
  bronze: 'Bronze',
  silver: 'Silver',
  gold: 'Gold',
  platinum: 'Platinum',
};

const FILTERS: readonly [Filter, string][] = [
  ['all', 'All'],
  ['earned', 'Earned'],
  ['locked', 'Not earned yet'],
];

export function BadgeCard({ badge, earned, reveal = false }: { badge: Badge; earned: boolean; reveal?: boolean }) {
  return (
    <li className={`badge ${earned ? 'badge--earned' : 'badge--locked'}`}>
      <Badge3D
        tier={badge.tier}
        shape={badge.shape}
        hue={badge.hue}
        emblem={badge.emblem}
        monogram={badge.monogram}
        ribbon={badge.kind === 'course'}
        earned={earned}
        reveal={reveal}
      />
      <span className="badge__text">
        <strong className="badge__title">{badge.title}</strong>
        <span className={`badge__status badge__status--${earned ? 'earned' : 'locked'}`}>
          <span aria-hidden="true">{earned ? '✓ ' : '🔒 '}</span>
          {earned ? 'Earned' : 'Not earned yet'}
        </span>
        <span className="badge__tier">{TIER_LABELS[badge.tier]}</span>
        <span className="badge__description">{earned ? badge.description : badge.hint}</span>
      </span>
    </li>
  );
}

function BadgeGrid({ badges, earned }: { badges: Badge[]; earned: Set<string> }) {
  return (
    <ul className="badge-list">
      {badges.map((badge) => (
        <BadgeCard key={badge.id} badge={badge} earned={earned.has(badge.id)} />
      ))}
    </ul>
  );
}

export default function BadgeList({
  courses = [],
  subjects = {},
  course,
  headingLevel = 3,
}: {
  /** Every released Course, in order. */
  courses?: BadgeCourse[];
  /** Subject id → title, for grouping Course Badges. */
  subjects?: Record<string, string>;
  /** On a Course page: show only this Course's Badge (with the Milestone Badges). */
  course?: string;
  headingLevel?: 3 | 4;
}) {
  const progress = useProgress();
  const id = useId();
  const [filter, setFilter] = useState<Filter>('all');
  const earned = earnedBadgeIds(progress);
  const shown = course ? courses.filter((c) => c.id === course) : courses;
  const every = allBadges(shown);
  const earnedCount = every.filter((b) => earned.has(b.id)).length;
  const keep = (b: Badge) => filter === 'all' || (filter === 'earned') === earned.has(b.id);
  const Heading = `h${headingLevel}` as const;

  const milestones = every.filter((b) => b.kind === 'milestone' && keep(b));
  const groups: { key: string; title: string; badges: Badge[] }[] = [];
  if (milestones.length > 0) groups.push({ key: 'milestones', title: 'Milestone Badges', badges: milestones });
  for (const c of shown) {
    const badge = every.find((b) => b.id === `course-complete:${c.id}`);
    if (!badge || !keep(badge)) continue;
    const key = course ? 'course' : (c.subject ?? 'other');
    let group = groups.find((g) => g.key === key);
    if (!group) {
      const subject = c.subject ? subjects[c.subject] : undefined;
      group = { key, title: course ? 'Course Badge' : `${subject ?? 'Other'} Course Badges`, badges: [] };
      groups.push(group);
    }
    group.badges.push(badge);
  }
  // On a Course page, that Course's own Badge comes first.
  if (course) groups.reverse();

  return (
    <div className="badge-collection">
      <div className="badge-collection__summary">
        <p className="badge-collection__count">
          <strong>{earnedCount}</strong> of {every.length} Badges earned
        </p>
        <span className="meter" aria-hidden="true">
          <span className="meter__fill" style={{ inlineSize: `${(earnedCount / Math.max(1, every.length)) * 100}%` }} />
        </span>
      </div>

      {course ? null : (
        <fieldset className="segmented badge-collection__filter">
          <legend className="visually-hidden">Show Badges</legend>
          <div className="segmented__options">
            {FILTERS.map(([value, label]) => (
              <label key={value} className="segmented__option">
                <input
                  type="radio"
                  name={`${id}-filter`}
                  value={value}
                  checked={filter === value}
                  onChange={() => setFilter(value)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {groups.length === 0 ? (
        <p className="badge-list__empty">
          {filter === 'earned'
            ? 'No Badges earned yet. Pass a Lesson Quiz or complete a Challenge to earn your first.'
            : 'You’ve earned every Badge. Amazing work!'}
        </p>
      ) : (
        groups.map((group) => (
          <section key={group.key} className="badge-collection__group" aria-labelledby={`${id}-${group.key}`}>
            <Heading id={`${id}-${group.key}`} className="badge-collection__heading">
              {group.title}
            </Heading>
            <BadgeGrid badges={group.badges} earned={earned} />
          </section>
        ))
      )}
    </div>
  );
}
