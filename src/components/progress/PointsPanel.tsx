import { useEffect, useId, useRef, useState } from 'react';
import { useProgress } from '../../lib/progress/useProgress';
import { LEVELS, formatPoints, levelFor, pointsBreakdown } from '../../lib/progress/points';
import type { Level } from '../../lib/progress/points';
import type { BadgeTier } from '../../lib/progress/badges';
import Badge3D from './Badge3D';

/**
 * Points, shown as more than a number (PRD §9.1): the total, the Learner's
 * Level and how far it is to the next, the ladder of Levels, where the points
 * came from, and the Courses that earned the most. Every figure is in text;
 * bars and the Level medal are decorative.
 */

const TOP_COURSES = 5;

export function levelTier(level: Level): BadgeTier {
  if (level.level >= 7) return 'platinum';
  if (level.level >= 5) return 'gold';
  if (level.level >= 3) return 'silver';
  return 'bronze';
}

/** Counts up to `target` quickly (in one step under reduced motion). */
function useCountUp(target: number): number {
  const [shown, setShown] = useState(target);
  const from = useRef(0);
  useEffect(() => {
    const duration = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 700;
    const start = performance.now();
    const origin = from.current;
    let frame = 0;
    const tick = (now: number) => {
      const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setShown(Math.round(origin + (target - origin) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
      else from.current = target;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
}

/** A compact Level meter: total, Level and points to the next Level. Used on the Quiz results screen. */
export function LevelMeter({ total }: { total: number }) {
  const { current, next, toNext, fraction } = levelFor(total);
  return (
    <div className="level-meter">
      <Badge3D
        tier={levelTier(current)}
        shape="hexagon"
        hue={262}
        monogram={String(current.level)}
        earned
        className="level-meter__medal"
      />
      <div className="level-meter__text">
        <p className="level-meter__total">
          <strong>{formatPoints(total)}</strong> points in total · Level {current.level}, {current.title}
        </p>
        <span className="meter" aria-hidden="true">
          <span className="meter__fill" style={{ inlineSize: `${fraction * 100}%` }} />
        </span>
        <p className="level-meter__next">
          {next
            ? `${formatPoints(toNext)} points to Level ${next.level}, ${next.title}`
            : 'Top Level reached. Legendary!'}
        </p>
      </div>
    </div>
  );
}

export default function PointsPanel({ courseTitles = {} }: { courseTitles?: Record<string, string> }) {
  const progress = useProgress();
  const id = useId();
  const [showAll, setShowAll] = useState(false);
  const breakdown = pointsBreakdown(progress);
  const { current, next, toNext, fraction } = levelFor(breakdown.total);
  const counted = useCountUp(breakdown.total);
  const courses = showAll ? breakdown.byCourse : breakdown.byCourse.slice(0, TOP_COURSES);
  const top = breakdown.byCourse[0]?.total ?? 0;
  const quizShare = breakdown.total === 0 ? 0 : (breakdown.quiz / breakdown.total) * 100;

  return (
    <div className="points-panel">
      <div className="points-panel__hero">
        <Badge3D
          tier={levelTier(current)}
          shape="hexagon"
          hue={262}
          monogram={String(current.level)}
          earned
          className="points-panel__medal"
        />
        <div className="points-panel__headline">
          <p className="points-panel__total">
            <span className="visually-hidden">{formatPoints(breakdown.total)} points</span>
            <span aria-hidden="true">
              <span className="points-panel__number">{formatPoints(counted)}</span>
              <span className="points-panel__unit">points</span>
            </span>
          </p>
          <p className="points-panel__level">
            Level {current.level} · <strong>{current.title}</strong>
          </p>
          <span className="meter meter--large" aria-hidden="true">
            <span className="meter__fill" style={{ inlineSize: `${fraction * 100}%` }} />
          </span>
          <p className="points-panel__next">
            {next
              ? `${formatPoints(toNext)} points to Level ${next.level}, ${next.title}`
              : 'You’ve reached the top Level. Legendary!'}
          </p>
        </div>
      </div>

      <ol className="level-ladder" aria-label="Levels">
        {LEVELS.map((level) => {
          const state = level.level < current.level ? 'done' : level.level === current.level ? 'current' : 'todo';
          return (
            <li
              key={level.level}
              className={`level-ladder__step level-ladder__step--${state}`}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              <span className="level-ladder__dot" aria-hidden="true">
                {state === 'done' ? '✓' : level.level}
              </span>
              <span className="level-ladder__title">{level.title}</span>
              <span className="level-ladder__min">{formatPoints(level.min)}+</span>
              {state === 'done' ? <span className="visually-hidden"> (reached)</span> : null}
            </li>
          );
        })}
      </ol>

      <div className="points-panel__sources">
        <h3 id={`${id}-sources`}>Where your points come from</h3>
        <span className="split-bar" aria-hidden="true">
          {breakdown.total > 0 ? (
            <>
              <span className="split-bar__quiz" style={{ inlineSize: `${quizShare}%` }} />
              <span className="split-bar__challenge" style={{ inlineSize: `${100 - quizShare}%` }} />
            </>
          ) : null}
        </span>
        <ul className="points-legend" aria-labelledby={`${id}-sources`}>
          <li>
            <span className="points-legend__swatch points-legend__swatch--quiz" aria-hidden="true" />
            Quizzes: <strong>{formatPoints(breakdown.quiz)}</strong>
          </li>
          <li>
            <span className="points-legend__swatch points-legend__swatch--challenge" aria-hidden="true" />
            Challenges and Terminal Labs: <strong>{formatPoints(breakdown.challenge)}</strong>
          </li>
        </ul>
        <p className="points-panel__note">
          You get 10 points for each correct Quiz answer, and the points shown on each Challenge and Terminal Lab. Only
          your best Attempt at each counts, so trying again never loses points.
        </p>
      </div>

      <div className="points-panel__courses">
        <h3 id={`${id}-courses`}>Points by Course</h3>
        {breakdown.byCourse.length === 0 ? (
          <p className="points-panel__empty">No points yet. Take a Lesson Quiz to earn your first.</p>
        ) : (
          <>
            <ol className="course-bars" aria-labelledby={`${id}-courses`}>
              {courses.map((c) => (
                <li key={c.course} className="course-bars__row">
                  <span className="course-bars__name">{courseTitles[c.course] ?? c.course}</span>
                  <span className="course-bars__track" aria-hidden="true">
                    <span className="course-bars__fill" style={{ inlineSize: `${(c.total / top) * 100}%` }} />
                  </span>
                  <span className="course-bars__value">{formatPoints(c.total)}</span>
                </li>
              ))}
            </ol>
            {breakdown.byCourse.length > TOP_COURSES ? (
              <button
                type="button"
                className="button button--secondary button--small"
                aria-expanded={showAll}
                onClick={() => setShowAll((v) => !v)}
              >
                {showAll ? 'Show top 5 Courses' : `Show all ${breakdown.byCourse.length} Courses`}
              </button>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
