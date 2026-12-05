import { useState } from 'react';
import type { ChallengeData } from '../../lib/content/schemas';
import { challengeKey } from '../../lib/quiz/scoring';
import { useProgress } from '../../lib/progress/useProgress';
import OrderChallenge from './OrderChallenge';
import PlaceChallenge from './PlaceChallenge';
import ConnectChallenge from './ConnectChallenge';
import ScenarioChallenge from './ScenarioChallenge';

/**
 * A Lesson's Challenges (PRD §5.5), configured in
 * `src/content/challenges/<course>/<lesson>.yaml`. Each type is a reusable
 * component; authors never write code for a Challenge.
 *
 * With more than one, they are shown one at a time behind a row of buttons
 * naming each Challenge (with a ✓ once solved), so the page isn't a long stack
 * of puzzles. Every Challenge stays mounted while hidden, so switching never
 * loses an answer in progress.
 */
export default function Challenges({ challenges, lessonId }: { challenges: ChallengeData[]; lessonId: string }) {
  const [index, setIndex] = useState(0);
  const progress = useProgress();
  const many = challenges.length > 1;

  return (
    <div className="challenges">
      {many ? (
        <div className="challenge-picker" role="group" aria-label="Choose a Challenge">
          <p className="challenge-picker__position" aria-hidden="true">
            Challenge {index + 1} of {challenges.length}
          </p>
          <ol className="challenge-picker__list">
            {challenges.map((challenge, i) => {
              const solved = progress.challengePoints[challengeKey(lessonId, challenge.id)] !== undefined;
              return (
                <li key={challenge.id}>
                  <button
                    type="button"
                    className="challenge-picker__button"
                    aria-pressed={i === index}
                    onClick={() => setIndex(i)}
                  >
                    <span className="challenge-picker__number" aria-hidden="true">
                      {solved ? '✓' : i + 1}
                    </span>
                    <span>
                      {challenge.title}
                      <span className="visually-hidden">
                        {`: Challenge ${i + 1} of ${challenges.length}`}
                        {solved ? ', done before' : ''}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      ) : null}
      {challenges.map((challenge, i) => (
        <div key={challenge.id} className="challenges__item" hidden={many && i !== index}>
          {challenge.type === 'order' ? (
            <OrderChallenge challenge={challenge} lessonId={lessonId} />
          ) : challenge.type === 'place' ? (
            <PlaceChallenge challenge={challenge} lessonId={lessonId} />
          ) : challenge.type === 'connect' ? (
            <ConnectChallenge challenge={challenge} lessonId={lessonId} />
          ) : (
            <ScenarioChallenge challenge={challenge} lessonId={lessonId} />
          )}
        </div>
      ))}
    </div>
  );
}
