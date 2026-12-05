import { useId, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { progressStore } from '../../lib/progress/store';
import { useProgress } from '../../lib/progress/useProgress';
import type { Progress } from '../../lib/progress/schema';
import { parseProgressFile, progressFileName, serialiseProgress } from '../../lib/progress/transfer';
import { totalPoints } from '../../lib/quiz/scoring';
import BadgeList from './BadgeList';
import PointsPanel from './PointsPanel';
import NotesCollection from './NotesCollection';
import type { NoteLesson } from '../../lib/progress/notes';
import type { BadgeCourse } from '../../lib/progress/badges';
import SoundToggle from '../fun/SoundToggle';

/**
 * The Progress page's controls. Progress is always saved automatically in
 * this browser (localStorage); here the Learner can also save it to a file,
 * load it back from a file (e.g. on another device), or reset it. Loading and
 * resetting both replace what's here, so each asks for confirmation in a
 * modal `<dialog>` (focus kept inside, Escape cancels).
 */

function summarise(progress: Progress) {
  return [
    ['Completed Lessons', progress.completedLessons.length],
    ['Completed Courses', progress.completedCourses.length],
    ['Points', totalPoints(progress)],
    ['Badges', progress.badges.length],
    ['Notes', Object.values(progress.notes).filter((n) => n.trim()).length],
  ] as const;
}

export default function ProgressManager({
  courses = [],
  subjects = {},
  lessons = [],
}: {
  /** Every released Course, in order. */
  courses?: BadgeCourse[];
  /** Subject id → title. */
  subjects?: Record<string, string>;
  /** Every Lesson in a released Course, in order, to head the Learner's Notes. */
  lessons?: NoteLesson[];
}) {
  const courseTitles = Object.fromEntries(courses.map((c) => [c.id, c.title]));
  const progress = useProgress();
  const id = useId();
  const resetDialog = useRef<HTMLDialogElement>(null);
  const loadDialog = useRef<HTMLDialogElement>(null);
  const resetOpener = useRef<HTMLButtonElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Progress | null>(null);
  const [message, setMessage] = useState('');

  const save = () => {
    const blob = new Blob([serialiseProgress(progress)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = progressFileName();
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    setMessage('Your progress has been saved to a file.');
  };

  const onFileChosen = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const result = parseProgressFile(await file.text());
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    setMessage('');
    setPending(result.progress);
    loadDialog.current?.showModal();
  };

  const confirmLoad = () => {
    if (pending) progressStore().replace(pending);
    setPending(null);
    loadDialog.current?.close();
    setMessage('Your progress has been loaded from the file.');
  };

  const confirmReset = () => {
    progressStore().reset();
    resetDialog.current?.close();
    setMessage('Your progress has been reset.');
  };

  return (
    <div className="progress-manager">
      <dl className="progress-summary">
        {summarise(progress).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <h2>Your points</h2>
      <PointsPanel courseTitles={courseTitles} />

      <h2>Your Badges</h2>
      <BadgeList courses={courses} subjects={subjects} />

      <h2>Your notes</h2>
      <NotesCollection lessons={lessons} courseTitles={courseTitles} />

      <h2>Sound effects</h2>
      <p>Short sounds for right and wrong answers and new Badges. They’re off unless you turn them on.</p>
      <SoundToggle />

      <h2>Save or load your progress</h2>
      <p>
        Your progress is saved automatically in this browser. To keep a backup, or to carry on in another browser or on
        another device, save it to a file and load that file there.
      </p>
      <div className="button-row">
        <button type="button" className="button" onClick={save}>
          <span aria-hidden="true">⬇ </span>Save progress to a file
        </button>
        <button type="button" className="button button--secondary" onClick={() => fileInput.current?.click()}>
          <span aria-hidden="true">⬆ </span>Load progress from a file…
        </button>
        <input
          ref={fileInput}
          id={`${id}-file`}
          type="file"
          accept="application/json,.json"
          className="visually-hidden"
          tabIndex={-1}
          aria-label="Choose a progress file to load"
          onChange={onFileChosen}
        />
      </div>

      <h2>Start again</h2>
      <p>Resetting clears everything on this device, including your Notes and preferences.</p>
      <button
        ref={resetOpener}
        type="button"
        className="button button--danger"
        onClick={() => {
          setMessage('');
          resetDialog.current?.showModal();
        }}
      >
        Reset progress…
      </button>

      <p role="status" className="progress-manager__status">
        {message}
      </p>

      <dialog
        ref={loadDialog}
        className="dialog"
        aria-labelledby={`${id}-load-title`}
        aria-describedby={`${id}-load-desc`}
        onClose={() => setPending(null)}
      >
        <h2 id={`${id}-load-title`}>Replace your progress with the file?</h2>
        <div id={`${id}-load-desc`}>
          <p>The progress on this device will be replaced by the file’s progress:</p>
          {pending ? (
            <ul>
              {summarise(pending).map(([label, value]) => (
                <li key={label}>
                  {label}: {value}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="dialog__actions">
          <button
            type="button"
            className="button button--secondary"
            autoFocus
            onClick={() => loadDialog.current?.close()}
          >
            Cancel
          </button>
          <button type="button" className="button" onClick={confirmLoad}>
            Yes, load this progress
          </button>
        </div>
      </dialog>

      <dialog
        ref={resetDialog}
        className="dialog"
        aria-labelledby={`${id}-reset-title`}
        aria-describedby={`${id}-reset-desc`}
        onClose={() => resetOpener.current?.focus()}
      >
        <h2 id={`${id}-reset-title`}>Reset all progress?</h2>
        <p id={`${id}-reset-desc`}>
          This clears your Completed Lessons, Quiz scores, Challenge points, Badges, Notes and preferences on this
          device. It can’t be undone, unless you’ve saved your progress to a file.
        </p>
        <div className="dialog__actions">
          <button
            type="button"
            className="button button--secondary"
            autoFocus
            onClick={() => resetDialog.current?.close()}
          >
            Cancel
          </button>
          <button type="button" className="button button--danger" onClick={confirmReset}>
            Yes, reset everything
          </button>
        </div>
      </dialog>
    </div>
  );
}
