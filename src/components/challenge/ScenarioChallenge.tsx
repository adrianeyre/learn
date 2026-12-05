import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { ScenarioChallengeData, ScenarioGrade } from '../../lib/content/schemas';
import { GRADE_LABEL, OUTCOME_LABEL, playScenario, scenarioPoints } from '../../lib/challenge/scenario';
import { hashString } from '../../lib/challenge/logic';
import { seededRandom, shuffle } from '../../lib/quiz/shuffle';
import { challengeKey, recordChallenge } from '../../lib/quiz/scoring';
import { progressStore } from '../../lib/progress/store';
import { useProgress } from '../../lib/progress/useProgress';
import { badgeFor } from '../../lib/progress/badges';
import { playSound } from '../../lib/fun/sound';
import { Confetti } from '../fun/Celebration';
import ReadAloudControls from '../read-aloud/ReadAloudControls';

/**
 * Scenario Challenge (ADR 0019, PRD §5.5): a short branching conversation with the Learn Café team.
 *
 * The conversation so far stays on screen as a transcript. The Learner picks an Option from a radio group and
 * presses Confirm (a stray click or key press never commits a choice), sees the choice's grade and feedback, then
 * presses Continue to hear the reply. At the ending they see the outcome, Star Rating and points, with Try again.
 * Focus moves to each new piece of feedback or line, which is also announced in a polite live region.
 */

const GRADE_ICON: Record<ScenarioGrade, string> = { best: '✓', okay: '~', poor: '✗' };

export default function ScenarioChallenge({
  challenge,
  lessonId,
}: {
  challenge: ScenarioChallengeData;
  lessonId: string;
}) {
  const [choices, setChoices] = useState<number[]>([]);
  /** True between Confirm and Continue, while the Learner reads the feedback on their choice. */
  const [reviewing, setReviewing] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [earned, setEarned] = useState<string>('');
  const [burst, setBurst] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const progress = useProgress();
  const best = progress.challengePoints[challengeKey(lessonId, challenge.id)];
  const focusTarget = useRef<HTMLElement | null>(null);
  const pendingFocus = useRef(false);
  const uid = useId();
  const id = `challenge-${challenge.id}`;

  const state = useMemo(() => playScenario(challenge, choices), [challenge, choices]);
  // While reviewing, the reply to the last choice is held back until Continue.
  const shown = reviewing ? state.transcript.slice(0, -1) : state.transcript;
  const finished = !reviewing && state.ending !== undefined;
  const node = state.node;

  // Options in a fixed shuffled order per node, so the best one isn't always first. Seeded, so the server
  // and browser agree; Try again keeps the order, which lets a Learner explore a different branch on purpose.
  const options = useMemo(
    () =>
      shuffle(
        (node.options ?? []).map((option, index) => ({ option, index })),
        seededRandom(hashString(`${challenge.id}/${node.id}`)),
      ),
    [challenge.id, node],
  );

  useEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    focusTarget.current?.focus();
  });

  const focusNext = () => {
    pendingFocus.current = true;
  };

  const confirm = (event: FormEvent) => {
    event.preventDefault();
    if (selected === null) {
      setNotice('Choose what to say first, then press Confirm.');
      return;
    }
    const option = node.options?.[selected];
    if (!option) return;
    setNotice('');
    setChoices((c) => [...c, selected]);
    setSelected(null);
    setReviewing(true);
    setAnnouncement(`${GRADE_LABEL[option.grade]} choice. ${option.feedback}`);
    playSound(option.grade === 'poor' ? 'wrong' : 'correct');
    focusNext();
  };

  const continueOn = () => {
    setReviewing(false);
    const next = state.node;
    if (next.ending) {
      const points = scenarioPoints(challenge.points, state.percent);
      const recorded = recordChallenge(progressStore().get(), challengeKey(lessonId, challenge.id), points);
      progressStore().replace(recorded.progress);
      let message = `You scored ${state.percent}%, ${state.stars} out of 3 stars, worth ${points} points.`;
      if (recorded.pointsAdded > 0) message += ` You earned ${recorded.pointsAdded} more points.`;
      if (recorded.newBadges.length > 0) {
        message += ` New Badge: ${recorded.newBadges.map((b) => badgeFor(b).title).join(', ')}.`;
        playSound('badge');
      }
      if (state.ending?.outcome === 'good') setBurst((n) => n + 1);
      setEarned(message);
      setAnnouncement(
        `${next.speaker}: ${next.text} ${OUTCOME_LABEL[next.ending.outcome]}. ${next.ending.text} ${message}`,
      );
    } else {
      setAnnouncement(`${next.speaker}: ${next.text}`);
    }
    focusNext();
  };

  const tryAgain = () => {
    setChoices([]);
    setReviewing(false);
    setSelected(null);
    setNotice('');
    setEarned('');
    setAttempt((n) => n + 1);
    setAnnouncement('Started the conversation again.');
    focusNext();
  };

  const lastIndex = shown.length - 1;

  return (
    <section
      className="challenge scenario"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-instructions`}
      data-challenge-type="scenario"
    >
      <Confetti burst={burst} />
      <header className="challenge__header">
        <p className="challenge__eyebrow">
          <span aria-hidden="true">💬 </span>
          Scenario · up to {challenge.points} points
          {best !== undefined ? (
            <span className="challenge__done">
              {' · '}
              <span aria-hidden="true">✓ </span>Done before, best {best} points
            </span>
          ) : null}
        </p>
        <h3 id={`${id}-title`} className="challenge__title">
          {challenge.title}
        </h3>
        <p className="challenge__instructions" id={`${id}-instructions`}>
          {challenge.instructions}
        </p>
        <p className="challenge__help">
          Choose what to say, then press Confirm. You’ll see why each choice works or doesn’t, then the conversation
          carries on. Every path reaches an ending, and you can try again.
        </p>
      </header>

      <ReadAloudControls target={`${id}-conversation`} label={`${challenge.title}: the conversation so far`} />

      <div id={`${id}-conversation`} className="scenario__conversation">
        <h4 className="visually-hidden">The conversation so far</h4>
        <ol className="scenario__transcript" key={attempt}>
          {shown.map((entry, i) => {
            const latest = i === lastIndex;
            const ref = latest
              ? (el: HTMLElement | null) => {
                  focusTarget.current = el;
                }
              : undefined;
            if (entry.kind === 'line') {
              const speakerId = `${uid}-line-${i}`;
              return (
                <li key={i} className="scenario__line" data-kind="line">
                  <p
                    className="scenario__said"
                    aria-labelledby={speakerId}
                    aria-describedby={`${speakerId}-text`}
                    role="group"
                    tabIndex={latest ? -1 : undefined}
                    ref={ref}
                  >
                    <strong className="scenario__speaker" id={speakerId}>
                      {entry.speaker}
                    </strong>
                    <span className="visually-hidden">: </span>
                    <span className="scenario__text" id={`${speakerId}-text`}>
                      {entry.text}
                    </span>
                  </p>
                </li>
              );
            }
            return (
              <li key={i} className="scenario__line scenario__line--you" data-kind="choice">
                <p className="scenario__said">
                  <strong className="scenario__speaker">You</strong>
                  <span className="visually-hidden">: </span>
                  <span className="scenario__text">{entry.text}</span>
                </p>
                <div
                  className="scenario__feedback"
                  data-grade={entry.grade}
                  tabIndex={latest ? -1 : undefined}
                  ref={ref}
                >
                  <p>
                    <strong>
                      <span aria-hidden="true">{GRADE_ICON[entry.grade]} </span>
                      {GRADE_LABEL[entry.grade]} choice.
                    </strong>{' '}
                    {entry.feedback}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        {finished && state.ending ? (
          <div className="scenario__ending" data-outcome={state.ending.outcome}>
            <h4
              className="scenario__ending-title"
              tabIndex={-1}
              ref={(el) => {
                focusTarget.current = el;
              }}
            >
              {OUTCOME_LABEL[state.ending.outcome]}
            </h4>
            <p>{state.ending.text}</p>
            <p className="scenario__score">
              <span className="stars">
                <span aria-hidden="true">
                  {'★'.repeat(state.stars)}
                  {'☆'.repeat(3 - state.stars)}
                </span>{' '}
                {state.stars} out of 3 stars
              </span>
              <span data-read-aloud="skip"> · {earned}</span>
            </p>
          </div>
        ) : null}
      </div>

      {reviewing ? (
        <div className="challenge__actions">
          <button type="button" className="button" onClick={continueOn}>
            Continue
          </button>
        </div>
      ) : finished ? (
        <div className="challenge__actions">
          <button type="button" className="button" onClick={tryAgain}>
            Try again
          </button>
        </div>
      ) : (
        <form className="scenario__choose" onSubmit={confirm} noValidate>
          <fieldset className="scenario__options">
            <legend className="scenario__question">What do you say?</legend>
            {options.map(({ option, index }) => {
              const inputId = `${uid}-${node.id}-${index}`;
              return (
                <div key={`${node.id}-${index}`} className="scenario__option">
                  <input
                    type="radio"
                    id={inputId}
                    name={`${uid}-${node.id}`}
                    value={index}
                    checked={selected === index}
                    onChange={() => {
                      setSelected(index);
                      setNotice('');
                    }}
                  />
                  <label htmlFor={inputId}>{option.text}</label>
                </div>
              );
            })}
          </fieldset>
          {notice ? (
            <p className="scenario__notice" role="alert">
              {notice}
            </p>
          ) : null}
          <div className="challenge__actions">
            <button type="submit" className="button">
              Confirm
            </button>
          </div>
        </form>
      )}

      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </section>
  );
}
