import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useProgress } from '../../lib/progress/useProgress';
import { collectNotes } from '../../lib/progress/notes';
import type { NoteLesson } from '../../lib/progress/notes';

/**
 * All the Learner's Notes in one place (PRD §9.2), on the Progress page:
 * every Lesson's Notes merged into one document, under Course and Lesson
 * headings, in Course order. "Export as PDF…" prints just that document, so
 * the browser's "Save as PDF" makes a tagged A4 PDF of it, made on this
 * device: the Notes are never sent anywhere.
 */

const noop = () => () => {};
const PRINT_CLASS = 'print-notes';

const today = () => new Date().toISOString().slice(0, 10);

export default function NotesCollection({
  lessons = [],
  courseTitles = {},
}: {
  /** Every Lesson in a released Course, in Course then Lesson order. */
  lessons?: NoteLesson[];
  courseTitles?: Record<string, string>;
}) {
  const progress = useProgress();
  // The print copy is only added once hydrated (it lives in <body>, outside this island).
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const courses = collectNotes(progress.notes, lessons, courseTitles);
  const count = courses.reduce((n, c) => n + c.lessons.length, 0);

  const exportPdf = () => {
    const root = document.documentElement;
    const title = document.title;
    // The browser suggests the page title as the PDF's file name.
    document.title = `Learn notes ${today()}`;
    root.classList.add(PRINT_CLASS);
    const done = () => {
      root.classList.remove(PRINT_CLASS);
      document.title = title;
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
    window.print();
  };

  if (count === 0) {
    return (
      <p className="notes-collection__empty">
        No notes yet. Use <strong>Take notes</strong> in any Lesson, and they’ll all be gathered here.
      </p>
    );
  }

  const notesDocument = (level: 'screen' | 'print') => {
    const Course = level === 'print' ? 'h2' : 'h3';
    const Lesson = level === 'print' ? 'h3' : 'h4';
    return courses.map((course) => (
      <section key={course.id} className="notes-collection__course">
        <Course className="notes-collection__course-title">{course.title}</Course>
        {course.lessons.map((lesson) => (
          <article key={lesson.id} className="notes-collection__lesson">
            <Lesson className="notes-collection__lesson-title">
              {level === 'screen' && lesson.href ? <a href={lesson.href}>{lesson.title}</a> : lesson.title}
            </Lesson>
            <div className="notes-collection__text">{lesson.text}</div>
          </article>
        ))}
      </section>
    ));
  };

  return (
    <div className="notes-collection">
      <div className="notes-collection__bar">
        <p className="notes-collection__count">
          {count} {count === 1 ? 'Lesson' : 'Lessons'} with notes, in {courses.length}{' '}
          {courses.length === 1 ? 'Course' : 'Courses'}
        </p>
        <button type="button" className="button" onClick={exportPdf}>
          <span aria-hidden="true">⬇ </span>Export as PDF…
        </button>
      </div>
      <p className="notes-collection__help">
        Opens your browser’s print window: choose <strong>Save as PDF</strong> as the printer. The PDF is made on this
        device; your notes aren’t sent anywhere.
      </p>
      <div className="notes-collection__document">{notesDocument('screen')}</div>
      {mounted
        ? createPortal(
            <div className="notes-print">
              <h1>My Learn notes</h1>
              <p className="notes-print__meta">Saved {today()}</p>
              {notesDocument('print')}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
