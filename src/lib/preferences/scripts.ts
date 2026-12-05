import { PROGRESS_STORAGE_KEY } from '../progress/schema';
import type { Progress } from '../progress/schema';
import { layoutFor } from './effects';

/**
 * Learning Preference effects that must be in place before first paint, so
 * the layout never jumps (PRD §8.4). They are inline scripts, kept as strings
 * and dependency-free; unit tests run these exact strings against a DOM.
 *
 * - `<html data-learning="visual hands-on">` (or `balanced`) and
 *   `<html data-layout="scene-first|balanced|text-first">` drive the CSS effects.
 * - The Lesson arrangement expands "Try it yourself" and matching Preference
 *   Blocks. Challenges always stay after the Steps: every Lesson teaches first.
 */

/** Runs in `<head>`. Mirrors `layoutFor` in `effects.ts` (a unit test checks they agree). */
export const PREFERENCES_BOOT_SCRIPT = `(function(){var d=document.documentElement,l=[],m=null;try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(PROGRESS_STORAGE_KEY)})||'null');var s=p&&p.preferences;if(s&&Array.isArray(s.learning))l=s.learning.filter(function(x,i,a){return['visual','listening','reading-writing','hands-on'].indexOf(x)>-1&&a.indexOf(x)===i;});if(s&&['scene-first','balanced','text-first'].indexOf(s.layout)>-1)m=s.layout;}catch(e){}var y=m;for(var i=0;!y&&i<l.length;i++){if(l[i]==='visual')y='scene-first';if(l[i]==='reading-writing')y='text-first';}d.setAttribute('data-learning',l.length?l.join(' '):'balanced');d.setAttribute('data-layout',y||'balanced');})();`;

/** Arranges a Lesson page for the preferences on `<html data-learning>`. Source of a `function(document)`. */
const ARRANGE_LESSON_FUNCTION = `function(document){var r=document.documentElement,l=(r.getAttribute('data-learning')||'').split(' '),h=function(p){return l.indexOf(p)>-1;};document.querySelectorAll('details[data-try-it]').forEach(function(d){d.open=h('hands-on');});document.querySelectorAll('details[data-preference]').forEach(function(d){var m=h(d.getAttribute('data-preference'));d.open=m;d.toggleAttribute('data-matching',m);});}`;

/** Inline script placed straight after a Lesson's markup. */
export const ARRANGE_LESSON_SCRIPT = `(${ARRANGE_LESSON_FUNCTION})(document);`;

let arrange: ((doc: Document) => void) | undefined;

/** Re-arranges the Lesson on this page after the Learner changes preference. */
export function arrangeLesson(doc: Document = document): void {
  arrange ??= new Function(`return ${ARRANGE_LESSON_FUNCTION}`)() as (doc: Document) => void;
  arrange(doc);
}

/** Applies preferences to `<html>` (and the Lesson, if this is a Lesson page) when they change. */
export function applyPreferences(preferences: Progress['preferences'], doc: Document = document): void {
  const root = doc.documentElement;
  const learning = preferences.learning.length > 0 ? preferences.learning.join(' ') : 'balanced';
  const layout = layoutFor(preferences.learning, preferences.layout);
  const learningChanged = root.getAttribute('data-learning') !== learning;
  root.setAttribute('data-learning', learning);
  root.setAttribute('data-layout', layout);
  // Only when the preferences themselves change, so a layout switch never re-collapses what the Learner opened.
  if (learningChanged) arrangeLesson(doc);
}
