import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';

/**
 * Dragging for Challenges with Pointer Events, so it works with a mouse, a
 * pen and touch alike. Dragging is only ever a shortcut: every Challenge also
 * works by selecting an item and then a target (2.5.7), and by keyboard.
 *
 * Drop targets are elements with `data-drop-id`. A press that moves less than
 * a few pixels is left alone so it behaves as an ordinary click.
 */

const THRESHOLD = 6;

interface DragState {
  id: string;
  pointerId: number;
  startX: number;
  startY: number;
  element: HTMLElement;
  moved: boolean;
}

export interface PointerDrag {
  /** Spread onto each draggable element. */
  dragProps(id: string): {
    onPointerDown(event: PointerEvent<HTMLElement>): void;
    onClickCapture(event: MouseEvent<HTMLElement>): void;
  };
  /** Id of the item being dragged, if any. */
  dragging: string | null;
  /** Id of the drop target under the pointer, if any. */
  over: string | null;
}

function dropIdAt(x: number, y: number): string | null {
  const el = document.elementFromPoint(x, y);
  return el?.closest<HTMLElement>('[data-drop-id]')?.dataset['dropId'] ?? null;
}

export function usePointerDrag(onDrop: (dragId: string, dropId: string) => void): PointerDrag {
  const state = useRef<DragState | null>(null);
  const suppressClick = useRef(false);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const dropRef = useRef(onDrop);
  useEffect(() => {
    dropRef.current = onDrop;
  }, [onDrop]);

  const clear = useCallback(() => {
    const s = state.current;
    if (s) {
      s.element.style.transform = '';
      s.element.style.pointerEvents = '';
      s.element.style.zIndex = '';
      s.element.removeAttribute('data-dragging');
    }
    state.current = null;
    setDragging(null);
    setOver(null);
  }, []);

  useEffect(() => {
    const move = (event: globalThis.PointerEvent) => {
      const s = state.current;
      if (!s || event.pointerId !== s.pointerId) return;
      const dx = event.clientX - s.startX;
      const dy = event.clientY - s.startY;
      if (!s.moved && Math.hypot(dx, dy) < THRESHOLD) return;
      if (!s.moved) {
        s.moved = true;
        // Let the pointer "see through" the dragged item to the target below.
        s.element.style.pointerEvents = 'none';
        s.element.style.zIndex = '10';
        s.element.setAttribute('data-dragging', '');
        setDragging(s.id);
      }
      event.preventDefault();
      s.element.style.transform = `translate(${dx}px, ${dy}px)`;
      setOver(dropIdAt(event.clientX, event.clientY));
    };
    const up = (event: globalThis.PointerEvent) => {
      const s = state.current;
      if (!s || event.pointerId !== s.pointerId) return;
      if (s.moved) {
        suppressClick.current = true;
        const target = dropIdAt(event.clientX, event.clientY);
        const id = s.id;
        clear();
        if (target) dropRef.current(id, target);
      } else {
        clear();
      }
    };
    const cancel = (event: globalThis.PointerEvent) => {
      if (state.current && event.pointerId === state.current.pointerId) clear();
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
  }, [clear]);

  const dragProps = useCallback(
    (id: string) => ({
      onPointerDown(event: PointerEvent<HTMLElement>) {
        if (event.button !== 0 || !event.isPrimary) return;
        // Buttons inside a draggable item (e.g. "Move up") keep working as buttons.
        const control = (event.target as Element).closest('button, a, input, select, textarea');
        if (control && control !== event.currentTarget) return;
        suppressClick.current = false;
        state.current = {
          id,
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          element: event.currentTarget,
          moved: false,
        };
      },
      onClickCapture(event: MouseEvent<HTMLElement>) {
        // A drag ends with a click on the item; it must not also select it.
        if (suppressClick.current) {
          suppressClick.current = false;
          event.preventDefault();
          event.stopPropagation();
        }
      },
    }),
    [],
  );

  return { dragProps, dragging, over };
}
