import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import LessonNotes from './LessonNotes';
import { useProgress } from '../../lib/progress/useProgress';
import { useEffects } from '../../lib/preferences/usePreferences';
import {
  NOTES_MARGIN,
  clampNotesWindow,
  loadNotesWindow,
  saveNotesWindow,
  type NotesWindow,
} from '../../lib/lesson/window-layout';

/**
 * The Lesson's Notes (PRD §5.3, §9.2) in a floating window: "Take notes", at
 * the far left of the Back/Next bar, opens it over the Lesson without dimming
 * or blocking it, so the Learner can read and scroll while they write.
 *
 * The window can be moved (drag its title bar, or the arrow keys on its ✥
 * handle), resized (drag its corner grip, or the arrow keys on it) and made
 * full screen; the same button then reads "Exit full screen" to go back to its
 * own place and size. Shift makes the arrow keys take bigger steps. It's kept inside
 * the browser window, and its place, size and full screen are remembered in
 * this browser (`learn:notes-window`, listed in the Cookie policy). Escape or
 * Close shuts it and returns focus to the button. The button says "Your notes"
 * once there are some, and is the prominent, filled kind for Reading & Writing
 * (PRD §8.4).
 *
 * Notes need JavaScript to save, so the button only appears once hydrated.
 *
 * The window is rendered into `<body>` (a portal), not inside the Back/Next
 * bar where its button is: the bar is its own stacking layer, so a window
 * inside it would always sit under the site header and footer, hiding its
 * title bar (and "Exit full screen") when full screen.
 */

const noop = () => () => {};
const KEY_STEP = 16;
const KEY_STEP_BIG = 64;

const cssPixels = (name: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
const viewport = () => ({ width: window.innerWidth, height: window.innerHeight });

type Gesture = { kind: 'move' | 'resize'; id: number; x: number; y: number; start: NotesWindow };

export default function NotesDialog({ lessonId }: { lessonId: string }) {
  // False on the server and before hydration, so the button never shows where it can't work.
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const [win, setWin] = useState<NotesWindow | null>(null);
  const [message, setMessage] = useState('');
  const progress = useProgress();
  const effects = useEffects();
  const id = useId();
  const hasNotes = (progress.notes[lessonId] ?? '') !== '';
  const full = win?.full ?? false;

  /** The window's size as drawn: its natural size until it's been resized. */
  const natural = () => {
    const rect = dialog.current?.getBoundingClientRect();
    return { width: rect?.width ?? 0, height: rect?.height ?? 0 };
  };

  const place = (next: NotesWindow) => setWin(clampNotesWindow(next, natural(), viewport()));

  // Remember every change, once the window has a place.
  useEffect(() => {
    if (win) saveNotesWindow(win);
  }, [win]);

  // Stay on screen when the browser window is resized.
  useEffect(() => {
    if (!win) return;
    const onResize = () => setWin((w) => (w && !w.full ? clampNotesWindow(w, natural(), viewport()) : w));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [win]);

  const open = () => {
    const el = dialog.current;
    if (!el) return;
    el.show();
    if (!win) {
      // Where the Learner left it last time; otherwise bottom left, just above the Back/Next bar, where the button is.
      const saved = loadNotesWindow();
      if (saved) place(saved);
      else {
        const bars = cssPixels('--footer-height') + cssPixels('--lesson-bar-height');
        const y = window.innerHeight - bars - natural().height - NOTES_MARGIN * 2;
        place({ x: NOTES_MARGIN * 2, y, width: null, height: null, full: false });
      }
    }
    el.querySelector<HTMLTextAreaElement>('textarea')?.focus();
  };

  const close = () => dialog.current?.close();

  /** The window as it is on screen now, with its drawn size filled in. */
  const current = (): NotesWindow => {
    const rect = dialog.current?.getBoundingClientRect();
    return {
      x: rect?.left ?? 0,
      y: rect?.top ?? 0,
      width: win?.width ?? null,
      height: win?.height ?? null,
      full,
    };
  };

  const beginGesture = (kind: Gesture['kind'], event: ReactPointerEvent<HTMLElement>) => {
    if (event.button !== 0 || full) return;
    // The title bar (and its handle) moves the window; its other buttons stay buttons.
    if (kind === 'move' && (event.target as HTMLElement).closest('button:not([data-move-handle])')) return;
    const rect = dialog.current?.getBoundingClientRect();
    if (!rect) return;
    const start = kind === 'resize' ? { ...current(), width: rect.width, height: rect.height } : current();
    gesture.current = { kind, id: event.pointerId, x: event.clientX, y: event.clientY, start };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  const startMove = (event: ReactPointerEvent<HTMLElement>) => beginGesture('move', event);
  const startResize = (event: ReactPointerEvent<HTMLElement>) => beginGesture('resize', event);

  const onGesture = (event: ReactPointerEvent<HTMLElement>) => {
    const g = gesture.current;
    if (g?.id !== event.pointerId) return;
    const dx = event.clientX - g.x;
    const dy = event.clientY - g.y;
    if (g.kind === 'move') place({ ...g.start, x: g.start.x + dx, y: g.start.y + dy });
    else place({ ...g.start, width: (g.start.width ?? 0) + dx, height: (g.start.height ?? 0) + dy });
  };

  const endGesture = (event: ReactPointerEvent<HTMLElement>) => {
    if (gesture.current?.id !== event.pointerId) return;
    gesture.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const arrow = (event: ReactKeyboardEvent<HTMLElement>) => {
    const step = event.shiftKey ? KEY_STEP_BIG : KEY_STEP;
    const delta: Record<string, { x: number; y: number }> = {
      ArrowLeft: { x: -step, y: 0 },
      ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step },
      ArrowDown: { x: 0, y: step },
    };
    const d = delta[event.key];
    if (!d) return null;
    // Handled here, so the Lesson's own arrow keys (Back/Next) don't also fire.
    event.preventDefault();
    return d;
  };

  const onMoveKey = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const d = arrow(event);
    if (!d) return;
    const now = current();
    place({ ...now, x: now.x + d.x, y: now.y + d.y });
    setMessage('Notes window moved.');
  };

  const onResizeKey = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const d = arrow(event);
    if (!d) return;
    const now = current();
    const size = natural();
    place({ ...now, width: size.width + d.x, height: size.height + d.y });
    setMessage('Notes window resized.');
  };

  const toggleFull = () => {
    // Its own place and size are kept while full screen, to go back to.
    setWin((w) => (w ? { ...w, full: !w.full } : w));
    if (full) requestAnimationFrame(() => setWin((w) => (w ? clampNotesWindow(w, natural(), viewport()) : w)));
    setMessage(full ? 'Notes window back to its own size.' : 'Notes window full screen.');
  };

  // A non-modal dialog doesn't close on Escape by itself.
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      el.close();
    };
    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
  }, [mounted]);

  // An empty fragment, not null: Astro's React renderer only claims an island that returns a React element.
  if (!mounted) return <></>;

  const style =
    win && !full
      ? {
          left: `${win.x}px`,
          top: `${win.y}px`,
          ...(win.width === null ? {} : { width: `${win.width}px` }),
          ...(win.height === null ? {} : { height: `${win.height}px` }),
        }
      : undefined;

  return (
    <div className="notes-launcher">
      <button
        ref={opener}
        type="button"
        className={effects.notesProminent ? 'button notes-opener' : 'button button--secondary notes-opener'}
        aria-haspopup="dialog"
        onClick={() => (dialog.current?.open ? dialog.current.querySelector('textarea')?.focus() : open())}
      >
        <span aria-hidden="true">📓 </span>
        <span className="notes-opener__text">{hasNotes ? 'Your notes' : 'Take notes'}</span>
      </button>
      {createPortal(
        <dialog
          ref={dialog}
          className={full ? 'notes-dialog notes-dialog--full' : 'notes-dialog'}
          aria-labelledby={`${id}-title`}
          data-read-aloud="skip"
          style={style}
          onClose={() => opener.current?.focus()}
        >
          <div
            className="notes-dialog__header"
            onPointerDown={startMove}
            onPointerMove={onGesture}
            onPointerUp={endGesture}
            onPointerCancel={endGesture}
          >
            {full ? null : (
              <button
                type="button"
                className="notes-dialog__handle"
                data-move-handle
                aria-label="Move the notes window"
                aria-describedby={`${id}-move-help`}
                onKeyDown={onMoveKey}
              >
                <span aria-hidden="true">✥</span>
              </button>
            )}
            <h2 id={`${id}-title`} className="notes-dialog__title">
              <span aria-hidden="true">📓 </span>Notes
            </h2>
            <button type="button" className="button button--secondary notes-dialog__full" onClick={toggleFull}>
              <span aria-hidden="true">{full ? '🗗 ' : '⛶ '}</span>
              {full ? 'Exit full screen' : 'Full screen'}
            </button>
            <button type="button" className="button button--secondary" onClick={close}>
              Close
            </button>
            <p id={`${id}-move-help`} className="visually-hidden">
              Drag the title bar, or use the arrow keys on this handle, to move the window.
            </p>
          </div>
          <div className="notes-dialog__body">
            <LessonNotes lessonId={lessonId} />
          </div>
          {full ? null : (
            <button
              type="button"
              className="notes-dialog__resize"
              aria-label="Resize the notes window"
              aria-describedby={`${id}-resize-help`}
              onPointerDown={startResize}
              onPointerMove={onGesture}
              onPointerUp={endGesture}
              onPointerCancel={endGesture}
              onKeyDown={onResizeKey}
            >
              <span aria-hidden="true">◢</span>
            </button>
          )}
          <p id={`${id}-resize-help`} className="visually-hidden">
            Drag this corner, or use the arrow keys on it, to make the window bigger or smaller.
          </p>
          <p className="visually-hidden" aria-live="polite">
            {message}
          </p>
        </dialog>,
        document.body,
      )}
    </div>
  );
}
