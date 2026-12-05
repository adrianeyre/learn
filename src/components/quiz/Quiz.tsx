import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { drawEvenly, shuffle, shuffleOptions } from '../../lib/quiz/shuffle';
import { PASS_MARK, recordQuizAttempt, totalPoints } from '../../lib/quiz/scoring';
import type { AttemptResult, QuizKind } from '../../lib/quiz/scoring';
import { progressStore } from '../../lib/progress/store';
import { badgeFor } from '../../lib/progress/badges';
import { playSound } from '../../lib/fun/sound';
import { Confetti, useShake } from '../fun/Celebration';
import SoundToggle from '../fun/SoundToggle';
import { BadgeCard } from '../progress/BadgeList';
import { LevelMeter } from '../progress/PointsPanel';
import { CodeHighlightsContext, RichText } from './RichText';
import type { CodeHighlights } from '../../lib/code/tokens';
import type { QuizOption, QuizQuestion } from '../../lib/quiz/types';
import { useEffects } from '../../lib/preferences/usePreferences';
import { hasInteracted, readAloud } from '../../lib/read-aloud/service';
import { readingFor } from '../../lib/read-aloud/reading';
import { voiceSettings } from '../../lib/read-aloud/lesson';
import ReadAloudControls from '../read-aloud/ReadAloudControls';

/**
 * A Lesson Quiz or Course Quiz (PRD §6): Questions drawn and shuffled afresh
 * on every Attempt (ADR 0007), one at a time, with immediate right/wrong by
 * icon and text plus the Explanation. No timer. The Options are a native
 * radio group; the result is announced in a live region (4.1.3).
 */

export type { QuizOption, QuizQuestion };

export interface QuizProps {
  title: string;
  /** One pool for a Lesson Quiz; one per Lesson for a Course Quiz. */
  pools: QuizQuestion[][];
  /** How many Questions each Attempt draws. */
  size: number;
  course: string;
  courseTitle: string;
  /** The Course's Subject, which colours its Course Badge. */
  courseSubject?: string | undefined;
  courseLessons: string[];
  quiz: QuizKind;
  /** The pools' code blocks, coloured at build time (`highlightRichText`). */
  highlights?: CodeHighlights;
}

interface Answered {
  question: QuizQuestion;
  options: QuizOption[];
  chosen: number;
}

type Phase =
  | { name: 'start' }
  | { name: 'question'; questions: { question: QuizQuestion; options: QuizOption[] }[]; index: number }
  | { name: 'results'; result: AttemptResult };

const letter = (i: number) => String.fromCharCode(65 + i);

function newAttempt(pools: QuizQuestion[][], size: number) {
  const drawn = pools.length === 1 ? shuffle(pools[0]!).slice(0, size) : drawEvenly(pools, size);
  return drawn.map((question) => ({ question, options: shuffleOptions(question.options) }));
}

/** Reads an element aloud, as if its 🔊 button were pressed (used by auto-read). */
function readElement(id: string) {
  const element = document.getElementById(id);
  if (element) readAloud().speak(id, readingFor(element), { settings: voiceSettings });
}

export default function Quiz({ highlights = {}, ...props }: QuizProps) {
  return (
    <CodeHighlightsContext.Provider value={highlights}>
      <QuizBody {...props} />
    </CodeHighlightsContext.Provider>
  );
}

function QuizBody({
  title,
  pools,
  size,
  course,
  courseTitle,
  courseSubject,
  courseLessons,
  quiz,
}: Omit<QuizProps, 'highlights'>) {
  const id = useId();
  // 🔊 controls only inside a Lesson; the Course Quiz page has none (ADR 0018).
  const withReadAloud = quiz.kind !== 'course';
  const [phase, setPhase] = useState<Phase>({ name: 'start' });
  const [answers, setAnswers] = useState<Answered[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [confetti, setConfetti] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [reviewing, setReviewing] = useState(false);
  const shake = useShake(wrong);
  const effects = useEffects();
  /** Id of the element to focus once the next screen has rendered. */
  const pendingFocus = useRef<string | null>(null);
  const total = Math.min(
    size,
    pools.reduce((sum, p) => sum + p.length, 0),
  );

  // Move focus after each change of screen, once React has rendered it.
  useEffect(() => {
    if (!pendingFocus.current) return;
    document.getElementById(pendingFocus.current)?.focus();
    pendingFocus.current = null;
  });

  const headingId = `${id}-heading`;
  const nextId = `${id}-next`;
  const resultsId = `${id}-results`;
  const questionId = `${id}-question`;
  const feedbackId = `${id}-feedback`;
  const questionIndex = phase.name === 'question' ? phase.index : -1;

  // Listening: read each Question with its Options, then the Explanation (PRD §8.4). Never before an interaction.
  useEffect(() => {
    if (!effects.autoRead || questionIndex < 0 || !hasInteracted()) return;
    readElement(checked ? feedbackId : questionId);
  }, [effects.autoRead, questionIndex, checked, feedbackId, questionId]);

  // Leaving a Question (or the Quiz) stops anything still being read about it.
  useEffect(
    () => () => {
      const owner = readAloud().get().owner;
      if (owner === questionId || owner === feedbackId) readAloud().stop();
    },
    [questionIndex, questionId, feedbackId],
  );

  const start = () => {
    pendingFocus.current = headingId;
    setAnswers([]);
    setSelected(null);
    setChecked(false);
    setReviewing(false);
    setPhase({ name: 'question', questions: newAttempt(pools, size), index: 0 });
  };

  if (phase.name === 'start') {
    return (
      <div className="quiz">
        <p>
          {total} Questions, one at a time. There’s no timer, and you can retry as often as you like. Score {PASS_MARK}%
          or more to pass.
        </p>
        <div className="quiz__actions">
          <button type="button" className="button" onClick={start}>
            Start the {title}
          </button>
          <SoundToggle />
        </div>
      </div>
    );
  }

  if (phase.name === 'results') {
    return (
      <Results
        id={id}
        result={phase.result}
        answers={answers}
        courseTitle={courseTitle}
        courseSubject={courseSubject}
        course={course}
        reviewing={reviewing}
        withReadAloud={withReadAloud}
        onReview={() => setReviewing((r) => !r)}
        onRetry={start}
        headingId={resultsId}
      />
    );
  }

  const { questions, index } = phase;
  const current = questions[index]!;
  const isLast = index === questions.length - 1;
  const chosenCorrect = selected !== null && current.options[selected]?.correct === true;
  const correctIndex = current.options.findIndex((o) => o.correct);

  const check = (event: FormEvent) => {
    event.preventDefault();
    if (selected === null || checked) return;
    setChecked(true);
    pendingFocus.current = nextId;
    setAnswers((a) => [...a, { question: current.question, options: current.options, chosen: selected }]);
    if (chosenCorrect) {
      setConfetti((n) => n + 1);
      playSound('correct');
    } else {
      setWrong((n) => n + 1);
      playSound('wrong');
    }
  };

  const next = () => {
    if (isLast) {
      const result = recordQuizAttempt(progressStore().get(), {
        course,
        courseLessons,
        quiz,
        answers: answers.map((a) => a.options[a.chosen]?.correct === true),
      });
      progressStore().replace(result.progress);
      if (result.newBadges.length > 0) playSound('badge');
      pendingFocus.current = resultsId;
      setPhase({ name: 'results', result });
      return;
    }
    pendingFocus.current = headingId;
    setSelected(null);
    setChecked(false);
    setPhase({ ...phase, index: index + 1 });
  };

  const name = `${id}-q${index}`;
  const promptId = `${id}-prompt`;

  return (
    <form
      className={['quiz', 'quiz-question', shake.className].filter(Boolean).join(' ')}
      onAnimationEnd={shake.onAnimationEnd}
      onSubmit={check}
    >
      <Confetti burst={confetti} />
      <div className="section-heading">
        <h3 id={headingId} className="quiz-question__position" tabIndex={-1}>
          Question {index + 1} of {questions.length}
        </h3>
        {withReadAloud ? (
          <ReadAloudControls target={questionId} label={`Question ${index + 1} and its Options`} />
        ) : null}
      </div>
      <div id={questionId}>
        <div id={promptId} className="quiz-question__prompt">
          <RichText text={current.question.prompt} />
        </div>
        <div className="quiz-options" role="radiogroup" aria-labelledby={`${headingId} ${promptId}`}>
          {current.options.map((option, i) => {
            const state = !checked
              ? undefined
              : i === correctIndex
                ? 'correct'
                : i === selected
                  ? 'incorrect'
                  : undefined;
            return (
              <label key={option.text} className="option quiz-option" data-state={state}>
                <input
                  type="radio"
                  name={name}
                  value={i}
                  checked={selected === i}
                  disabled={checked && selected !== i}
                  aria-describedby={state ? `${name}-${i}-mark` : undefined}
                  onChange={() => !checked && setSelected(i)}
                />
                <span className="option__letter" aria-hidden="true">
                  {letter(i)}
                </span>
                <span className="quiz-option__text">
                  <span className="visually-hidden">Option {letter(i)}: </span>
                  <RichText text={option.text} phrasing />
                </span>
                {state ? (
                  <span id={`${name}-${i}-mark`} className="option__mark">
                    <span aria-hidden="true">{state === 'correct' ? '✓' : '✗'} </span>
                    {state === 'correct' ? 'Correct answer' : 'Your answer'}
                  </span>
                ) : null}
              </label>
            );
          })}
        </div>
      </div>

      <div id={feedbackId} className="quiz-feedback" aria-live="polite" aria-atomic="true">
        {checked ? (
          <>
            <p className="quiz-feedback__result" data-correct={chosenCorrect}>
              <span aria-hidden="true">{chosenCorrect ? '✓ ' : '✗ '}</span>
              {chosenCorrect ? 'Correct' : 'Incorrect'}
            </p>
            <div className="quiz-feedback__explanation">
              <RichText text={current.question.explanation} />
            </div>
          </>
        ) : null}
      </div>
      {checked && withReadAloud ? (
        <div className="quiz-feedback__tools">
          <ReadAloudControls target={feedbackId} label="the Explanation" />
        </div>
      ) : null}

      <div className="quiz__actions">
        {checked ? (
          <button id={nextId} type="button" className="button" onClick={next}>
            {isLast ? 'See your results' : 'Next Question'}
            <span aria-hidden="true"> →</span>
          </button>
        ) : (
          <button type="submit" className="button" aria-disabled={selected === null}>
            Check answer
          </button>
        )}
        <p className="quiz__hint">{checked ? '' : 'Choose an Option, then check your answer.'}</p>
      </div>
    </form>
  );
}

function Stars({ stars }: { stars: 1 | 2 | 3 }) {
  return (
    <span className="stars">
      <span aria-hidden="true">
        {'★'.repeat(stars)}
        {'☆'.repeat(3 - stars)}
      </span>{' '}
      {stars} out of 3 stars
    </span>
  );
}

function Results({
  id,
  result,
  answers,
  courseTitle,
  courseSubject,
  course,
  reviewing,
  withReadAloud,
  onReview,
  onRetry,
  headingId,
}: {
  id: string;
  result: AttemptResult;
  answers: Answered[];
  courseTitle: string;
  courseSubject?: string | undefined;
  course: string;
  reviewing: boolean;
  withReadAloud: boolean;
  onReview(): void;
  onRetry(): void;
  headingId: string;
}) {
  const badges = result.newBadges.map((b) =>
    badgeFor(b, { [course]: courseTitle }, courseSubject ? { [course]: courseSubject } : {}),
  );
  const summary = `You scored ${result.correct} out of ${result.total}, ${result.percent}%. ${
    result.passed ? 'You passed.' : `You need ${PASS_MARK}% to pass.`
  }`;
  return (
    <div className="quiz quiz-results">
      <Confetti burst={result.passed ? 1 : 0} />
      <h3 tabIndex={-1} id={headingId}>
        {result.passed ? (
          <>
            <span aria-hidden="true">🎉 </span>Passed!
          </>
        ) : (
          'Not passed yet'
        )}
      </h3>
      <p className="visually-hidden" role="status">
        {summary}
      </p>
      <dl className="progress-summary quiz-results__summary">
        <div>
          <dt>Score</dt>
          <dd>
            {result.correct} / {result.total} <span className="quiz-results__percent">({result.percent}%)</span>
          </dd>
        </div>
        <div>
          <dt>Star Rating</dt>
          <dd>
            <Stars stars={result.stars} />
          </dd>
        </div>
        <div>
          <dt>Best Streak</dt>
          <dd>{result.streak} in a row</dd>
        </div>
        <div>
          <dt>Points</dt>
          <dd>{result.points}</dd>
        </div>
      </dl>
      <LevelMeter total={totalPoints(result.progress)} />
      <p>
        {result.passed
          ? 'Great work. This counts towards your progress.'
          : `Score ${PASS_MARK}% or more to pass. Have another go: you’ll get a fresh set of Questions.`}{' '}
        {result.newBest && result.total > 0 ? 'That’s your best score so far.' : null}
      </p>
      {result.courseCompleted ? (
        <p className="notice">
          <span aria-hidden="true">🏆 </span>You’ve completed the {courseTitle} Course!
        </p>
      ) : null}
      {badges.length > 0 ? (
        <section aria-labelledby={`${id}-badges`} className="quiz-results__badges">
          <h4 id={`${id}-badges`}>Badges earned</h4>
          <ul className="badge-list badge-list--new">
            {badges.map((b) => (
              <BadgeCard key={b.id} badge={b} earned reveal />
            ))}
          </ul>
          <p className="visually-hidden" role="status">
            {`New Badge${badges.length > 1 ? 's' : ''}: ${badges.map((b) => b.title).join(', ')}`}
          </p>
        </section>
      ) : null}
      <div className="quiz__actions">
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
        <button type="button" className="button button--secondary" aria-expanded={reviewing} onClick={onReview}>
          Review answers
        </button>
      </div>
      {reviewing ? (
        <ol className="quiz-review">
          {answers.map((a, i) => {
            const correct = a.options[a.chosen]?.correct === true;
            const right = a.options.find((o) => o.correct);
            return (
              <li key={`${a.question.id}-${i}`} className="quiz-review__item">
                <div className="quiz-review__prompt">
                  <RichText text={a.question.prompt} />
                </div>
                <p>
                  <strong>
                    <span aria-hidden="true">{correct ? '✓ ' : '✗ '}</span>
                    {correct ? 'Correct' : 'Incorrect'}.
                  </strong>{' '}
                  Your answer: <RichText text={a.options[a.chosen]?.text ?? ''} phrasing />
                </p>
                {correct ? null : (
                  <p>
                    Correct answer: <RichText text={right?.text ?? ''} phrasing />
                  </p>
                )}
                <div id={`${id}-review-${i}`} className="quiz-review__explanation">
                  <RichText text={a.question.explanation} />
                </div>
                {withReadAloud ? (
                  <ReadAloudControls target={`${id}-review-${i}`} label={`the Explanation for Question ${i + 1}`} />
                ) : null}
              </li>
            );
          })}
        </ol>
      ) : null}
    </div>
  );
}
