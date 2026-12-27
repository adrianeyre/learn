# Manual accessibility release checklist

WCAG 2.2 AA is release-blocking ([ADR 0012](architectural-decision-record/0012-wcag-2-2-aa-is-release-blocking.md)).
CI already runs axe on every built page, walks every page's Tab order, and tests the Quiz, Challenges, Steps and
welcome screen by keyboard alone (PRD §11.2). Automated tools find only part of the problems, so a person works
through this checklist **before every release**: each new Course, and any change to how pages, Scenes, Challenges,
the Quiz, Read Aloud or Cheatsheets work.

Copy the [record](#record) at the bottom into the release pull request and fill it in. A ❌ blocks the release until
it is fixed or written up as a known limitation in the [accessibility statement](../src/pages/accessibility.astro).

## What to test

Test on the **production build** (`pnpm build && pnpm preview`), not `pnpm dev`. For each check below, cover at least
one of each page type:

| Page type                | Example                                                                                               |
| ------------------------ | ----------------------------------------------------------------------------------------------------- |
| Home                     | `/`                                                                                                   |
| Course page              | `/courses/docker/`                                                                                    |
| Lesson (new ones first)  | `/courses/docker/why-containers/`: Steps, Scene, Hotspots, Challenges, Lesson Quiz, Read Aloud, Notes |
| Course Quiz              | `/courses/docker/quiz/`                                                                               |
| Cheatsheet (web and PDF) | `/courses/docker/cheatsheets/docker-cli-essentials/` and its PDF                                      |
| Progress                 | `/progress/` (save to and load from a file, reset)                                                    |
| Learning Preferences     | `/learning-preferences/`, the first-visit welcome screen (clear site data), header › Settings         |
| Accessibility statement  | `/accessibility/`                                                                                     |
| Not found                | any missing URL                                                                                       |

For a Course release, check **every new Lesson and Cheatsheet**, not just one.

## 1. Keyboard only

Unplug the mouse or don't touch the trackpad.

- [ ] The first Tab shows "Skip to main content", and it works.
- [ ] Every link, button, field, Hotspot and control can be reached with Tab and Shift+Tab, in a sensible order.
- [ ] Focus is always clearly visible, and never hidden by anything on the page; the header, Scene and footer all stay in the page flow (2.4.7, 2.4.11).
- [ ] Nothing traps focus. Dialogs and popovers (welcome screen, Hotspot explanations, Settings, footer documents) close with Escape and
      return focus to what opened them.
- [ ] Steps move with Next/Back and the left/right arrow keys; arrow keys inside the Scene rotate it instead.
- [ ] The Scene can be rotated, tilted, zoomed and reset with its buttons and keys.
- [ ] Every Challenge type can be completed: pick up with Enter or Space, choose a target, drop; Escape puts it back.
- [ ] A Scenario can be played to an ending: arrow keys choose an Option, Tab reaches Confirm, then Continue and
      Try again; nothing is committed before Confirm, and focus moves to each new feedback or line.
- [ ] The Lesson Quiz and Course Quiz can be finished: arrow keys choose an Option, Tab reaches "Check answer".
- [ ] Read Aloud, the Lesson bar's "Read aloud" / "Stop reading", Pause/Resume/Stop, speed and voice all work from the keyboard.
- [ ] Code blocks scroll sideways with the keyboard when they're focused, and Copy works.

## 2. Screen readers

Use each screen reader with its usual browser. Listen; don't read the screen.

| Screen reader | Platform       | Browser           |
| ------------- | -------------- | ----------------- |
| VoiceOver     | macOS (latest) | Safari            |
| VoiceOver     | iOS (latest)   | Safari            |
| NVDA (latest) | Windows 11     | Firefox or Chrome |

On each:

- [ ] The page title, language (English, UK) and headings make sense; the headings list (VO: rotor, NVDA: H / Insert+F7)
      shows a sensible outline with one `h1`.
- [ ] Landmarks are announced: banner, navigation, main, contentinfo; Lesson Steps and the breadcrumbs (where present)
      are navigation landmarks.
- [ ] Every control has a name that says what it does ("Next", "Read aloud: Key Points", "Hotspot: Your laptop").
- [ ] Moving Step announces the new Step ("Step 2 of 4: …") and the Scene's description for it.
- [ ] Each Hotspot is a button, and its explanation is read when opened.
- [ ] Challenges announce every move ("“CPU and memory” placed on Provided by the computer.") and the result.
- [ ] In a Scenario, each line is read with its speaker's name, feedback ("Best choice. …") and the ending are
      announced, and the grade is said in words, never shown by colour alone. An HR Callout is read as a named note.
- [ ] Quiz Options are a radio group; right/wrong feedback, the Explanation and the final score are announced, and
      never rely on colour (1.4.1, 4.1.3).
- [ ] Images (Scene fallback pictures, Cheatsheet diagrams) have useful alt text; decorative ones are silent.
- [ ] The welcome screen is announced as a dialog, the preferences as a group of checkboxes, and Escape skips it.
- [ ] Read Aloud doesn't fight the screen reader: it never starts on its own before you interact, and stops when asked.
- [ ] A video (where a page has one): the play button is announced with what pressing it sends to YouTube, focus moves to the player, and the transcript opens and reads in order.
- [ ] iOS: swiping through a Lesson reaches every Step's text, and double-tap works on Challenges (select then target,
      no dragging needed).
- [ ] The Cheatsheet PDF opens with a title, a language, bookmarks and a sensible reading order (VoiceOver: Preview;
      NVDA: Acrobat Reader). Anything that isn't is listed in the accessibility statement.

## 3. Zoom and reflow

- [ ] **200% zoom** (browser zoom, 1280 px wide window): all content and functions are there, and text doesn't
      overlap or get cut off.
- [ ] **400% zoom** (1280 px wide window), which is the same as **320 px wide**: no horizontal scrolling, except
      inside code blocks and tables, which scroll on their own (1.4.10).
- [ ] At 320 px: the Scene sits above the Step text, the Step navigation and Scene controls fit, Challenges and the
      Quiz work, and the header menu and Settings panel fit on screen.
- [ ] **Text spacing** (1.4.12): with the [text spacing bookmarklet](https://www.html5accessibility.com/tests/tsbookmarklet.html)
      on, nothing is cut off or overlaps.
- [ ] **Text-only zoom** to 200% (Firefox: View › Zoom › Zoom Text Only; Safari: ⌥⌘+): text grows and nothing
      breaks (1.4.4).

## 4. Forced colours (Windows high contrast)

Windows 11 › Settings › Accessibility › Contrast themes › **Night sky** and **Desert**, in Edge or Chrome. (Chrome
DevTools › Rendering › "Emulate CSS forced-colors: active" is a quick first check, but use the real thing for the
release.)

- [ ] Every button, field, toggle, card and Challenge item has a visible edge, and its text is readable.
- [ ] Focus is always visible.
- [ ] Selected and pressed states (theme, sound, layout, Settings radios, chosen Quiz Option, picked-up Challenge
      item, chosen preferences) can be told apart without colour.
- [ ] Quiz feedback and Challenge results show right and wrong by icon and text (✓ / ✗), not colour.
- [ ] The Read Aloud highlight is visible on the sentence being read.
- [ ] Progress (Course progress, Star Rating, Badges) is still readable as text.
- [ ] The Scene canvas keeps its own colours (browsers don't change canvas pixels), so the Step's text description
      and the Hotspot buttons carry everything you need. Check they do.
- [ ] Nothing is lost or invisible, including icons, separators and the Cost Callout / Clean-up Step borders.

## 5. Reduced motion and flashing

Turn on reduced motion (macOS: Accessibility › Display › Reduce motion; Windows: Accessibility › Visual effects ›
Animation effects off; iOS: Accessibility › Motion › Reduce Motion).

- [ ] Scenes jump straight to each Step's end state, with no camera fly-through.
- [ ] No confetti, no shake, no Hotspot pulse, no smooth scrolling.
- [ ] With reduced motion **off**, nothing flashes more than 3 times a second anywhere (2.3.1).

## 6. Also check

- [ ] Light and dark themes both: text and controls are readable (axe checks contrast, but look at hover, focus and
      disabled states too).
- [ ] Without WebGL (Chrome: `--disable-webgl` or chrome://settings › System › graphics acceleration off): every Scene
      shows its fallback picture and per-Step descriptions.
- [ ] Pointer targets are at least 24 × 24 px (2.5.8), and every drag has a non-dragging alternative (2.5.7).
- [ ] New content: plain English, every code block has a caption, every Scene Step has a description.

## Record

Copy this into the release pull request.

```markdown
### Manual accessibility checklist: <release, e.g. Docker Course>

Date: YYYY-MM-DD · Tester: @name · Build: <commit>

| Check                        | Result  | Notes |
| ---------------------------- | ------- | ----- |
| 1. Keyboard only             | ✅ / ❌ |       |
| 2. VoiceOver, macOS (Safari) | ✅ / ❌ |       |
| 2. VoiceOver, iOS (Safari)   | ✅ / ❌ |       |
| 2. NVDA, Windows             | ✅ / ❌ |       |
| 3. 200% / 400% zoom, 320 px  | ✅ / ❌ |       |
| 4. Forced colours            | ✅ / ❌ |       |
| 5. Reduced motion, flashing  | ✅ / ❌ |       |
| 6. Themes, no WebGL, targets | ✅ / ❌ |       |

Pages and Lessons covered: …
Issues opened: #…
```
