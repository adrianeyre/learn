/**
 * Ensures at most one WebGL canvas is active per page (PRD §5.4, ADR 0005).
 * A Scene claims the lock before creating its canvas; claiming revokes the
 * previous holder, which must then dispose of its canvas.
 */
export interface CanvasLock {
  claim(owner: string, onRevoke: () => void): void;
  release(owner: string): void;
  holder(): string | null;
}

export function createCanvasLock(): CanvasLock {
  let current: { owner: string; onRevoke: () => void } | null = null;
  return {
    claim(owner, onRevoke) {
      if (current && current.owner !== owner) {
        const previous = current;
        current = null;
        previous.onRevoke();
      }
      current = { owner, onRevoke };
    },
    release(owner) {
      if (current?.owner === owner) current = null;
    },
    holder: () => current?.owner ?? null,
  };
}

/** The page-wide lock shared by every Scene island. */
export const canvasLock = createCanvasLock();
