import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import type { ChallengeData } from '../../lib/content/schemas';
import { challengeKey, recordChallenge } from '../../lib/quiz/scoring';
import { progressStore } from '../../lib/progress/store';
import { useProgress } from '../../lib/progress/useProgress';
import { badgeFor } from '../../lib/progress/badges';
import { playSound } from '../../lib/fun/sound';
import { Confetti, useShake } from '../fun/Celebration';

/**
 * Shared chrome and scoring for every Challenge type (PRD §5.5): title,
 * instructions, a Check button, the result as text and icon, and Retry.
 * Solving a Challenge records its points in Progress (best kept); it never
 * affects Lesson completion or Quiz scores.
 */

export interface ChallengeResult {
  solved: boolean;
  message: string;
}

export function useChallenge(challenge: ChallengeData, lessonId: string) {
  const [result, setResult] = useState<ChallengeResult | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [burst, setBurst] = useState(0);
  const [wrong, setWrong] = useState(0);

  const submit = useCallback(
    (outcome: ChallengeResult) => {
      let message = outcome.message;
      if (outcome.solved) {
        const recorded = recordChallenge(progressStore().get(), challengeKey(lessonId, challenge.id), challenge.points);
        progressStore().replace(recorded.progress);
        message += recorded.pointsAdded > 0 ? ` You earned ${recorded.pointsAdded} points.` : '';
        if (recorded.newBadges.length > 0) {
          message += ` New Badge: ${recorded.newBadges.map((b) => badgeFor(b).title).join(', ')}.`;
          playSound('badge');
        } else {
          playSound('correct');
        }
        setBurst((n) => n + 1);
      } else {
        playSound('wrong');
        setWrong((n) => n + 1);
      }
      setResult({ ...outcome, message });
      setAnnouncement(`${outcome.solved ? 'Solved!' : 'Not quite.'} ${message}`);
    },
    [challenge, lessonId],
  );

  /** Clears the last result, e.g. when the Learner changes their answer. */
  const touch = useCallback((say?: string) => {
    setResult(null);
    if (say) setAnnouncement(say);
  }, []);

  return { result, announcement, submit, touch, burst, wrong };
}

export interface ChallengeFrameProps {
  challenge: ChallengeData;
  lessonId: string;
  headingLevel?: 'h3' | 'h4';
  state: ReturnType<typeof useChallenge>;
  onCheck(): void;
  onRetry(): void;
  /** Short extra help shown under the instructions, e.g. how to use the keyboard. */
  help: string;
  children: ReactNode;
}

export default function ChallengeFrame({
  challenge,
  lessonId,
  state,
  onCheck,
  onRetry,
  help,
  children,
}: ChallengeFrameProps) {
  const progress = useProgress();
  const best = progress.challengePoints[challengeKey(lessonId, challenge.id)];
  const shake = useShake(state.wrong);
  const id = `challenge-${challenge.id}`;
  return (
    <section
      className={['challenge', shake.className].filter(Boolean).join(' ')}
      onAnimationEnd={shake.onAnimationEnd}
      aria-labelledby={`${id}-title`}
      data-challenge-type={challenge.type}
    >
      <Confetti burst={state.burst} />
      <header className="challenge__header">
        <p className="challenge__eyebrow">
          <span aria-hidden="true">🧩 </span>
          {challenge.type === 'order' ? 'Put in order' : challenge.type === 'place' ? 'Drag to place' : 'Connect'}
          {' · '}
          {challenge.points} points
          {best !== undefined ? (
            <span className="challenge__done">
              {' · '}
              <span aria-hidden="true">✓ </span>Done before
            </span>
          ) : null}
        </p>
        <h3 id={`${id}-title`} className="challenge__title">
          {challenge.title}
        </h3>
        <p className="challenge__instructions" id={`${id}-instructions`}>
          {challenge.instructions}
        </p>
        <p className="challenge__help">{help}</p>
      </header>
      {children}
      <div className="challenge__result" role="status">
        {state.result ? (
          <p className="challenge__outcome" data-solved={state.result.solved}>
            <strong>
              <span aria-hidden="true">{state.result.solved ? '✓ ' : '✗ '}</span>
              {state.result.solved ? 'Solved!' : 'Not quite.'}
            </strong>{' '}
            {state.result.message}
          </p>
        ) : null}
      </div>
      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {state.announcement}
      </p>
      <div className="challenge__actions">
        <button type="button" className="button" onClick={onCheck}>
          Check
        </button>
        <button type="button" className="button button--secondary" onClick={onRetry}>
          {state.result?.solved ? 'Play again' : 'Start over'}
        </button>
      </div>
    </section>
  );
}
