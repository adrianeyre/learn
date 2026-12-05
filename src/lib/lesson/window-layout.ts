/**
 * Where the Learner likes the Lesson's windows (ADR 0017): the Lesson menu's
 * width and whether it's minimised, and the Notes window's place, size and
 * whether it's full screen. Each is a small item in local storage, separate
 * from Progress: it's only layout, so "Reset progress" leaves it alone, and the
 * Cookie policy lists every key here.
 */

export const LESSON_MENU_MINIMISED_KEY = 'learn:lesson-menu-minimised';
export const LESSON_MENU_WIDTH_KEY = 'learn:lesson-menu-width';
export const NOTES_WINDOW_KEY = 'learn:notes-window';

export interface NotesWindow {
  x: number;
  y: number;
  /** Null until the Learner resizes it: the window's natural size. */
  width: number | null;
  height: number | null;
  full: boolean;
}

interface Size {
  width: number;
  height: number;
}

/** The smallest the Notes window can be made: room for the title bar, a few lines and the status. */
export const NOTES_MIN: Size = { width: 288, height: 240 };
/** Kept this far inside the browser window's edges. */
export const NOTES_MARGIN = 8;

const within = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

/**
 * Keeps the Notes window fully on screen: no smaller than NOTES_MIN (unless the
 * screen is), no bigger than the screen, and its whole box inside the edges.
 * `natural` is its size when it hasn't been resized.
 */
export function clampNotesWindow(w: NotesWindow, natural: Size, viewport: Size): NotesWindow {
  const room = { width: viewport.width - NOTES_MARGIN * 2, height: viewport.height - NOTES_MARGIN * 2 };
  const width = w.width === null ? null : within(w.width, Math.min(NOTES_MIN.width, room.width), room.width);
  const height = w.height === null ? null : within(w.height, Math.min(NOTES_MIN.height, room.height), room.height);
  const box = { width: width ?? natural.width, height: height ?? natural.height };
  return {
    x: within(w.x, NOTES_MARGIN, viewport.width - box.width - NOTES_MARGIN),
    y: within(w.y, NOTES_MARGIN, viewport.height - box.height - NOTES_MARGIN),
    width,
    height,
    full: w.full,
  };
}

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const sizeOrNull = (v: unknown) => (finite(v) && v > 0 ? Math.round(v) : null);

/** The saved Notes window, or null if there isn't one or it isn't valid. */
export function parseNotesWindow(raw: string | null): NotesWindow | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== 'object' || value === null) return null;
  const v = value as Record<string, unknown>;
  if (!finite(v['x']) || !finite(v['y'])) return null;
  return {
    x: Math.round(v['x']),
    y: Math.round(v['y']),
    width: sizeOrNull(v['width']),
    height: sizeOrNull(v['height']),
    full: v['full'] === true,
  };
}

export function loadNotesWindow(): NotesWindow | null {
  try {
    return parseNotesWindow(localStorage.getItem(NOTES_WINDOW_KEY));
  } catch {
    // Storage blocked: start where the button is.
    return null;
  }
}

export function saveNotesWindow(w: NotesWindow): void {
  try {
    localStorage.setItem(NOTES_WINDOW_KEY, JSON.stringify(w));
  } catch {
    // Storage blocked or full: it just isn't remembered.
  }
}
