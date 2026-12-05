import { describe, expect, it } from 'vitest';
import { NOTES_MIN, clampNotesWindow, parseNotesWindow, type NotesWindow } from '../../src/lib/lesson/window-layout';

const viewport = { width: 1280, height: 800 };
const natural = { width: 448, height: 360 };
const at = (w: Partial<NotesWindow>): NotesWindow => ({ x: 100, y: 100, width: null, height: null, full: false, ...w });

describe('the Notes window', () => {
  it('stays where it is when it fits', () => {
    expect(clampNotesWindow(at({ width: 500, height: 400 }), natural, viewport)).toEqual(
      at({ width: 500, height: 400 }),
    );
  });

  it('is kept fully on screen, using its natural size until resized', () => {
    expect(clampNotesWindow(at({ x: -50, y: 2000 }), natural, viewport)).toEqual(at({ x: 8, y: 800 - 360 - 8 }));
    expect(clampNotesWindow(at({ x: 2000, y: -5, width: 600 }), natural, viewport)).toMatchObject({
      x: 1280 - 600 - 8,
      y: 8,
    });
  });

  it('is never made smaller than its minimum, or bigger than the screen', () => {
    expect(clampNotesWindow(at({ width: 10, height: 10 }), natural, viewport)).toMatchObject(NOTES_MIN);
    expect(clampNotesWindow(at({ x: 0, y: 0, width: 5000, height: 5000 }), natural, viewport)).toMatchObject({
      x: 8,
      y: 8,
      width: 1280 - 16,
      height: 800 - 16,
    });
  });

  it('fits a screen smaller than its minimum', () => {
    expect(clampNotesWindow(at({ width: 10, height: 10 }), natural, { width: 280, height: 200 })).toMatchObject({
      width: 264,
      height: 184,
    });
  });

  it('reads back what was saved, and ignores anything that is not a window', () => {
    const saved = at({ x: 40.4, y: 60, width: 520, height: 410, full: true });
    expect(parseNotesWindow(JSON.stringify(saved))).toEqual({ ...saved, x: 40 });
    expect(parseNotesWindow(JSON.stringify({ x: 1, y: 2, width: 'wide', height: -3 }))).toEqual(at({ x: 1, y: 2 }));
    expect(parseNotesWindow(null)).toBeNull();
    expect(parseNotesWindow('{not json')).toBeNull();
    expect(parseNotesWindow('[1,2]')).toBeNull();
    expect(parseNotesWindow(JSON.stringify({ x: 'left', y: 2 }))).toBeNull();
  });
});
