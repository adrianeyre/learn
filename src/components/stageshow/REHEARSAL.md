# Rehearsal: the site's Stageshow scenes

Scenes: `TerminalLabScene` (home hero and every Course page), `LessonFeatureScenes` (the home page's "How every Lesson
teaches" bento: Lesson pages, 3D clip, Order Challenge, Quiz) and `NotFoundScene` (404).

Gold: `hero-demo` and `ruled-bento` for the Terminal Lab (corner bleed, a satellite on the hero's corner, the kit
terminal); `bento`, `static-card`, `reorder` and `form-error` for the bento tiles; `ruled-bento` for the 404. Kept: the
layouts, crops, kit parts and beat structure. Changed: every look maps to the site's own tokens (`learn-look.css`), so
the scenes follow the Learner's light or dark theme; the terminal uses the site's Terminal Lab colours.

Beats: Terminal Lab: type the Step's command, Enter, output, the Lab's note, the Step ticks and the counter rolls on
(about 6s, plays once; Replay replays). Bento tiles each do one thing once as they scroll in: Next pressed and the page
moves on; the clip moves to its next shot; a step dragged into first place and marked right; a Quiz option picked and
explained. 404: `cd` to the missing path, the shell's error, `cd /courses/`.

Captured: 1440, 1280, 1100 and 390 wide; light and dark; reduced motion (posters); every Course's scene.

Gate (`film.mjs --gate`, hero, 1280): `rehearsal failed`. The lines left and why they stand:

- `kit override: .ss-check__fill`: a false positive. It is the kit's own `Check.css`, bundled under a hashed name, so the
  film can't tell it from the scene's CSS.
- `framing: satellite div.tl-task …`: deliberate. The Step card sits on the terminal's top-left corner over its title
  bar, so the window's top inset is the card's room, not a second gutter.
- `touching: ss-term__cmd … ss-term__caret`: deliberate. A terminal's block caret sits in the next character cell.
- `jump: ss-term__cmd width/x/height`: typing grows the command a character at a time, and a long command wraps onto a
  second line as a real terminal does.

Assumptions: pictures are decorative (`aria-hidden`) with a text equivalent beside each; their text still meets AA,
because axe checks it.

Not checked: a fresh-eye review by a second person; film gate runs for each bento tile and the 404 (checked by
screenshots at each width instead).
