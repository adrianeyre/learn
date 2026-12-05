import { useEffect, useRef, useState } from 'react';
import { progressStore } from '../../lib/progress/store';
import { withNotes } from '../../lib/progress/notes';
import { useEffects } from '../../lib/preferences/usePreferences';

/**
 * The Lesson's Notes box (PRD §5.3, §9.2): plain text, saved per Lesson in
 * Progress as the Learner types, and cleared by Reset progress. Bigger and
 * more prominent for Reading & Writing (PRD §8.4). On the Lesson page the box
 * sits in a pop-up (`NotesDialog`).
 */

const SAVE_DELAY_MS = 400;

export default function LessonNotes({ lessonId }: { lessonId: string }) {
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const box = useRef<HTMLTextAreaElement>(null);
  const effects = useEffects();

  // Load once hydrated, and follow Reset or another tab.
  useEffect(() => {
    const load = () => {
      if (timer.current !== undefined) return; // don't overwrite unsaved typing
      setText(progressStore().get().notes[lessonId] ?? '');
    };
    load();
    return progressStore().subscribe(load);
  }, [lessonId]);

  const flush = (value: string) => {
    clearTimeout(timer.current);
    timer.current = undefined;
    progressStore().update((p) => withNotes(p, lessonId, value));
    setStatus('Saved in this browser.');
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  // In a pop-up (see NotesDialog), save straight away when it closes, so nothing typed is left waiting.
  useEffect(() => {
    const dialog = box.current?.closest('dialog');
    if (!dialog) return;
    const onClose = () => {
      if (timer.current !== undefined && box.current) flush(box.current.value);
    };
    dialog.addEventListener('close', onClose);
    return () => dialog.removeEventListener('close', onClose);
  });

  return (
    // Emphasis for Reading & Writing comes from CSS on <html data-learning>, so it's there before hydration.
    <div className="notes">
      <label className="notes__label" htmlFor="lesson-notes">
        Your notes for this Lesson
      </label>
      <p id="lesson-notes-hint" className="settings__note">
        Plain text, saved in this browser as you type. Reset progress clears them; saving your progress to a file keeps
        them.
      </p>
      <textarea
        ref={box}
        id="lesson-notes"
        className="notes__box"
        rows={effects.notesProminent ? 10 : 5}
        value={text}
        aria-describedby="lesson-notes-hint lesson-notes-status"
        spellCheck
        onChange={(e) => {
          const value = e.target.value;
          setText(value);
          setStatus('');
          clearTimeout(timer.current);
          timer.current = setTimeout(() => flush(value), SAVE_DELAY_MS);
        }}
        onBlur={(e) => {
          if (timer.current !== undefined) flush(e.target.value);
        }}
      />
      <p id="lesson-notes-status" className="notes__status">
        {status}
      </p>
    </div>
  );
}
