import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { clampStep, hashForStep, stepIndexFromHash, stepStore } from '../../lib/lesson/step-store';
import { prefersReducedMotion } from '../../lib/scene/environment';

/**
 * Page navigation for a Lesson (ADR 0006, ADR 0017): Next/Back buttons and the
 * left and right arrow keys, never scroll. A Lesson's pages are "About this
 * Lesson", then its Steps, then the practise page (Challenges and the Lesson
 * Quiz), numbered as pages ("Page 2 of 6") as in the Lesson menu. The current page is in the
 * URL hash so it can be deep linked, and a link to anything inside a page (e.g.
 * `#lesson-quiz-title`) opens that page and scrolls to it. Each change is
 * announced in a live region, and links to the pages (the Lesson menu) are
 * marked `aria-current` as the Learner moves. Back, Next, the arrow keys and
 * the Lesson menu start each new page from the top of the window.
 */

interface Page {
  id: string;
  title: string;
}

export interface LessonStepsProps {
  steps: Page[];
  /** The first page, before Step 1. */
  intro?: Page;
  /** The page after the last Step. */
  practise?: Page;
  /** CSS selector of the element containing the Lesson's page sections. */
  container: string;
}

/** The page for a URL hash: a page hash, or the id of something inside a page. -1 if neither. */
function pageForHash(hash: string, ids: readonly string[]): { index: number; target: HTMLElement | null } {
  const index = stepIndexFromHash(hash, ids);
  if (index >= 0) return { index, target: null };
  let target: HTMLElement | null;
  try {
    target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  } catch {
    // A malformed hash (e.g. a stray %) names nothing.
    target = null;
  }
  const page = target?.closest<HTMLElement>('[data-step]')?.dataset['step'];
  return { index: page === undefined ? -1 : ids.indexOf(page), target };
}

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.closest('[data-scene]') !== null);

export default function LessonSteps({ steps: lessonSteps, intro, practise, container }: LessonStepsProps) {
  const pages = useMemo(
    () => [...(intro ? [intro] : []), ...lessonSteps, ...(practise ? [practise] : [])],
    [intro, lessonSteps, practise],
  );
  // Key Points come with the last Step, which is the last page before the practise page.
  const lastStep = (intro ? 1 : 0) + lessonSteps.length - 1;
  const ids = pages.map((p) => p.id);
  const idsKey = ids.join('|');
  const [index, setIndex] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const backRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const stableIds = useRef(ids);
  /** The page the address opens on, until it's showing: the store never hears of the first page on its way there. */
  const opening = useRef<number | null>(null);
  const count = pages.length;

  /** Every page is numbered, as in the Lesson menu: "Page 2 of 6". */
  const positionOf = useCallback((i: number) => `Page ${i + 1} of ${count}`, [count]);

  const show = useCallback(
    (next: number, options: { announce: boolean; focusHeading: boolean; updateHash: boolean; toTop?: boolean }) => {
      const target = clampStep(next, count);
      const id = stableIds.current[target];
      if (id === undefined) return;
      setIndex(target);
      if (options.updateHash) {
        history.replaceState(history.state, '', hashForStep(id));
      }
      if (options.announce) {
        setAnnouncement(`${positionOf(target)}: ${pages[target]?.title ?? ''}`);
      }
      // Wait for the DOM update before moving focus or scrolling.
      requestAnimationFrame(() => {
        const heading = document.getElementById(`step-${id}-title`);
        if (options.focusHeading) heading?.focus({ preventScroll: true });
        // On a wide screen the Lesson scrolls inside `.lesson-layout`; on a phone the whole page does.
        const layout = document.querySelector('.lesson-layout');
        // Back, Next and the Lesson menu start the new page from the top. Jump there: the content has just been swapped,
        // and a smooth scroll can stop short when the page's height changes or another scroll is still running.
        if (options.toTop) {
          layout?.scrollTo({ top: 0, behavior: 'instant' });
          window.scrollTo({ top: 0, behavior: 'instant' });
          return;
        }
        const section = document.getElementById(`step-${id}`);
        const top = Math.max(0, layout?.getBoundingClientRect().top ?? 0);
        if (section && section.getBoundingClientRect().top < top) {
          section.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        }
      });
    },
    [count, pages, positionOf],
  );

  // Initial page from the URL hash, and follow later hash changes (e.g. the Lesson menu's links).
  useEffect(() => {
    const open = (initial: boolean) => {
      const { index: i, target } = pageForHash(location.hash, stableIds.current);
      if (i < 0) return;
      if (initial) opening.current = i;
      show(i, {
        announce: !initial,
        focusHeading: !initial && target === null,
        updateHash: false,
        toTop: !initial && target === null,
      });
      // Something inside the page: once it's showing, take the Learner to it.
      if (target) requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
    };
    open(true);
    const fromHash = () => open(false);
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, [show]);

  // "Read whole Lesson" moves through the pages as each one is read (PRD §7).
  useEffect(
    () => stepStore.onRequest((i) => show(i, { announce: true, focusHeading: false, updateHash: true })),
    [show],
  );

  // Show only the current page, mark it in the Lesson menu, and share it with the reader.
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(container);
    if (!root) return;
    root.setAttribute('data-enhanced', '');
    const currentId = stableIds.current[index];
    root.querySelectorAll<HTMLElement>('[data-step]').forEach((section) => {
      const current = section.dataset['step'] === currentId;
      section.toggleAttribute('data-current', current);
      section.hidden = !current;
    });
    // Key Points sum up the Lesson, so they appear with its last Step rather than on every page.
    root.toggleAttribute('data-last-step', index === lastStep);
    document.querySelectorAll<HTMLAnchorElement>('a[data-page-link]').forEach((link) => {
      if (link.dataset['pageLink'] === currentId) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    if (opening.current !== null && opening.current !== index) return;
    opening.current = null;
    stepStore.set({ ids: stableIds.current, index });
  }, [index, lastStep, container, idsKey]);

  const go = useCallback(
    (delta: number, viaButton: boolean) => {
      const next = clampStep(index + delta, count);
      if (next === index) return;
      // Keep focus on the button that was pressed unless it is about to be disabled.
      const leavingEdge = viaButton && (next === 0 || next === count - 1);
      show(next, { announce: true, focusHeading: leavingEdge, updateHash: true, toTop: true });
    },
    [index, count, show],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (isTyping(event.target)) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        go(1, false);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        go(-1, false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [go]);

  // An empty fragment, not null: Astro's React renderer only claims an island that returns a React element.
  // With null it falls through to the MDX renderer, which calls this outside React ("Invalid hook call").
  if (count === 0) return <></>;
  const position = positionOf(index);
  const title = pages[index]?.title ?? '';
  const upNext = pages[index + 1];

  return (
    <nav className="step-nav" aria-label="Lesson Steps">
      <button
        ref={backRef}
        type="button"
        className="button button--secondary"
        onClick={() => go(-1, true)}
        disabled={index === 0}
      >
        <span aria-hidden="true">← </span>Back
      </button>
      <div className="step-nav__middle">
        <p className="step-nav__position">
          {position}
          <span className="visually-hidden">: {title}</span>
        </p>
        {/* A picture of the position the text above already gives, so screen readers skip it. */}
        <ol className="step-nav__progress" aria-hidden="true">
          {pages.map((page, i) => (
            <li
              key={page.id}
              className="step-nav__segment"
              data-done={i < index ? '' : undefined}
              data-current={i === index ? '' : undefined}
            />
          ))}
        </ol>
        {upNext ? <p className="step-nav__next-up">Next: {upNext.title}</p> : null}
      </div>
      <button ref={nextRef} type="button" className="button" onClick={() => go(1, true)} disabled={index === count - 1}>
        Next<span aria-hidden="true"> →</span>
      </button>
      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </nav>
  );
}
