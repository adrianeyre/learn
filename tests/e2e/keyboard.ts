import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

/**
 * Keyboard-only journeys (#64, PRD §11.2, ADR 0012).
 *
 * A keyboard-only test must reach and use everything the way a Learner without a mouse would:
 *
 * - Move focus only with keys: `tabTo` (Tab / Shift+Tab) and arrow keys inside widgets such as radio
 *   groups. Never `locator.click()` or `locator.focus()`, which skip the real Tab order.
 * - Act with `press(page, 'Enter')` or `press(page, 'Space')`, then assert what changed, including
 *   what was announced (live regions) and where focus went.
 * - Check every stop is visible: `expectVisibleFocus` (WCAG 2.4.7 focus visible, 2.4.11 not obscured).
 *
 * Used by the Quiz, Challenge, Step and welcome-screen tests, and by `keyboard.spec.ts`, which walks the
 * whole Tab order of every built page.
 */

/** A short, readable description of the focused element, for failure messages. */
export async function describeFocus(page: Page): Promise<string> {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return '<body>';
    const name =
      el.getAttribute('aria-label') ??
      (el as HTMLElement).innerText?.trim().split('\n')[0]?.slice(0, 60) ??
      el.getAttribute('name') ??
      '';
    const role = el.getAttribute('role') ?? el.tagName.toLowerCase();
    return `${role}${el.id ? `#${el.id}` : ''} "${name}"`;
  });
}

/**
 * Presses Tab (or Shift+Tab with `reverse`) until `target` has focus, and returns how many presses it
 * took. Fails, listing the stops it passed, if `target` isn't reached within `max` presses: that means
 * it can't be reached by keyboard at all, or is much further away than expected.
 */
export async function tabTo(
  page: Page,
  target: Locator,
  { max = 80, reverse = false }: { max?: number; reverse?: boolean } = {},
): Promise<number> {
  const passed: string[] = [];
  for (let presses = 0; presses <= max; presses++) {
    if (await target.evaluate((el) => el === document.activeElement).catch(() => false)) return presses;
    if (presses === max) break;
    await page.keyboard.press(reverse ? 'Shift+Tab' : 'Tab');
    passed.push(await describeFocus(page));
  }
  throw new Error(`Couldn't reach ${target} with ${reverse ? 'Shift+' : ''}Tab. Passed:\n  ${passed.join('\n  ')}`);
}

/** Presses a key on whatever has focus (keyboard-only tests never click). */
export async function press(page: Page, key: 'Enter' | 'Space' | 'Escape' | `Arrow${string}` | string) {
  await page.keyboard.press(key);
}

/** Tabs to `target`, then activates it with Enter (or Space). */
export async function tabAndPress(page: Page, target: Locator, key: 'Enter' | 'Space' = 'Enter'): Promise<void> {
  await tabTo(page, target);
  await page.keyboard.press(key);
}

export interface FocusReport {
  /** What has focus, e.g. `button "Next"`. */
  focused: string;
  /** The focus indicator: an outline or box-shadow of at least 2px, or none. */
  indicator: string | null;
  /** True if something else is on top of the focused element's centre (2.4.11). */
  obscured: boolean;
  /** True if the focused element is at least partly inside the viewport. */
  inViewport: boolean;
  /** Where the element and the viewport are, for failure messages. */
  where?: string;
}

/** Inspects the focused element's focus indicator and whether it can be seen. */
export async function focusReport(page: Page): Promise<FocusReport> {
  const focused = await describeFocus(page);
  const details = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) return null;
    const style = getComputedStyle(el);
    const outlineOf = (s: CSSStyleDeclaration) =>
      s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2
        ? `outline ${s.outlineWidth} ${s.outlineStyle}`
        : null;
    const outline = outlineOf(style);
    const shadow = style.boxShadow && style.boxShadow !== 'none' ? `box-shadow ${style.boxShadow}` : null;
    // Some components draw focus around a wrapper, e.g. a whole card with `.card:has(a:focus-visible)`.
    let wrapper: string | null = null;
    for (let n = el.parentElement, depth = 0; n && depth < 4 && !wrapper; n = n.parentElement, depth++) {
      const o = outlineOf(getComputedStyle(n));
      if (o) wrapper = `${o} on ${n.tagName.toLowerCase()}.${n.className}`;
    }
    const rect = el.getBoundingClientRect();
    const inViewport =
      rect.bottom > 0 && rect.right > 0 && rect.top < window.innerHeight && rect.left < window.innerWidth;
    // Is anything (such as a sticky header) on top of the element's visible centre?
    const x = Math.min(Math.max(rect.left + rect.width / 2, 0), window.innerWidth - 1);
    const y = Math.min(Math.max(rect.top + rect.height / 2, 0), window.innerHeight - 1);
    const top = document.elementFromPoint(x, y);
    const obscured = inViewport && top !== null && top !== el && !el.contains(top) && !top.contains(el);
    // A <label> wrapping a native control shows focus through the control itself.
    const where = `top ${Math.round(rect.top)}, bottom ${Math.round(rect.bottom)}, viewport ${window.innerHeight}, scrollY ${Math.round(window.scrollY)}, page ${document.documentElement.scrollHeight}`;
    return { indicator: outline ?? shadow ?? wrapper, obscured, inViewport, where };
  });
  return details ? { focused, ...details } : { focused, indicator: null, obscured: false, inViewport: false };
}

/**
 * `focusReport`, after giving the page a moment to scroll the focused element into view and settle.
 * Pages scroll smoothly unless the Learner asks for reduced motion, so just after Tab the browser may
 * still be gliding, and on a busy CI runner a smooth scroll can take well over a second. Polls for up to three
 * seconds and returns the first report that passes, or the last one.
 */
async function settledFocusReport(page: Page): Promise<FocusReport> {
  let report = await focusReport(page);
  for (let i = 0; i < 60 && (!report.inViewport || report.obscured); i++) {
    await page.waitForTimeout(50);
    report = await focusReport(page);
  }
  return report;
}

/** Asserts the focused element shows a focus indicator, is scrolled into view and isn't hidden behind anything. */
export async function expectVisibleFocus(page: Page): Promise<void> {
  const report = await settledFocusReport(page);
  expect(report.indicator, `${report.focused} has no visible focus indicator`).not.toBeNull();
  expect(report.inViewport, `${report.focused} is focused but outside the viewport (${report.where})`).toBe(true);
  expect(report.obscured, `${report.focused} is hidden behind another element`).toBe(false);
}

/**
 * Walks the page's whole Tab order from the top, checking every stop with `expectVisibleFocus`, and
 * returns the stops in order. Stops when focus returns to the start or leaves the page, so it also
 * proves there is no keyboard trap (WCAG 2.1.2).
 */
export async function walkTabOrder(page: Page, { max = 150 }: { max?: number } = {}): Promise<string[]> {
  const stops: string[] = [];
  const seen = new Set<string>();
  // With every CPU busy, Chromium can leave a page without window focus: Tab still moves document.activeElement, but
  // :focus styles don't apply, so the skip link stays off-screen. Make sure this page has focus first.
  await page.bringToFront();
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const id = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      // A stable identity for the element: its path from <body>.
      const path: string[] = [];
      for (let n: Element | null = el; n && n !== document.body; n = n.parentElement) {
        path.unshift(`${n.tagName}:${Array.from(n.parentElement?.children ?? []).indexOf(n)}`);
      }
      return path.join('/');
    });
    if (id === null || seen.has(id)) return stops; // back to the start: no trap
    seen.add(id);
    const report = await settledFocusReport(page);
    stops.push(report.focused);
    expect(report.indicator, `Tab stop ${i + 1}, ${report.focused}, has no visible focus indicator`).not.toBeNull();
    expect(report.inViewport, `Tab stop ${i + 1}, ${report.focused}, is outside the viewport (${report.where})`).toBe(
      true,
    );
    expect(report.obscured, `Tab stop ${i + 1}, ${report.focused}, is hidden behind another element`).toBe(false);
  }
  throw new Error(`Focus never cycled back after ${max} Tab presses: a keyboard trap, or a very long page.`);
}
