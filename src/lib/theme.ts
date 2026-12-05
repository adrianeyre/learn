import type { Theme } from './progress/schema';

/** Applies a theme choice to `<html>`; `system` follows the OS setting. */
export function applyTheme(theme: Theme, root: HTMLElement = document.documentElement): void {
  if (theme === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', theme);
}

export function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches === true;
}

export function effectiveTheme(theme: Theme, prefersDark: boolean): 'light' | 'dark' {
  if (theme === 'system') return prefersDark ? 'dark' : 'light';
  return theme;
}

/**
 * Inline script run in `<head>` before first paint so a saved theme never
 * flashes. Must stay dependency-free and never throw.
 */
export const THEME_BOOT_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');try{var p=JSON.parse(localStorage.getItem('learn:progress')||'null');var t=p&&p.preferences&&p.preferences.theme;if(t==='light'||t==='dark')d.setAttribute('data-theme',t);}catch(e){}})();`;

/** The theme choices, in the order Settings shows them. System is the default. */
export const THEME_CHOICES: readonly { id: Theme; label: string; icon: string }[] = [
  { id: 'system', label: 'System', icon: '🖥️' },
  { id: 'light', label: 'Light', icon: '☀️' },
  { id: 'dark', label: 'Dark', icon: '🌙' },
];
