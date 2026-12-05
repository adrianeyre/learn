import type { ReadAloudState } from '../../lib/read-aloud/service';

/**
 * What a Read Aloud control's one stable primary button shows: Read aloud →
 * (Getting voice… while a voice downloads the first time) → Pause → Resume.
 * Shared by each block's controls and the Lesson bar's "Read aloud".
 */
export interface PrimaryButton {
  icon: string;
  text: string;
  action: 'play' | 'pause' | 'resume' | 'wait';
}

export function primaryButton(state: ReadAloudState, mine: boolean, playText: string): PrimaryButton {
  if (!mine) return { icon: '🔊', text: playText, action: 'play' };
  if (state.status === 'loading') {
    const share = state.progress === undefined ? '' : ` ${Math.floor(state.progress * 100)}%`;
    return { icon: '⏳', text: `Getting voice…${share}`, action: 'wait' };
  }
  if (state.status === 'playing') return { icon: '⏸', text: 'Pause', action: 'pause' };
  return { icon: '▶', text: 'Resume', action: 'resume' };
}

/** What the polite live region says, so a screen reader hears each change once (not every percent). */
export function announcement(state: ReadAloudState, mine: boolean, reading: string): string {
  if (!mine) return '';
  if (state.status === 'loading') return 'Getting the voice ready';
  return state.status === 'playing' ? reading : 'Reading paused';
}
