# 19. Scenario Challenges for people skills; Terminal Labs required only in technical Subjects

Date: 2026-12-03

## Status

Accepted. Narrows [ADR 0015](0015-terminal-labs-and-3d-clips.md): "every Lesson has at least one Terminal Lab" now
applies only to Subjects that teach tools or code. Designs the **Scenario** Challenge type that PRD §5.9 said would be
needed for Leadership & Management.

## Context

The third Subject, **Leadership & Management**, starts with a Course for first-time managers, **Becoming a Manager**.
Its Lessons teach people skills: 1:1s, feedback, delegation, coaching and conflict. There are no commands to type, so
a Terminal Lab in every Lesson would be forced and meaningless. The three Challenge types (`place`, `connect`,
`order`) still help with things like ordering the steps of a feedback conversation, but none of them lets a Learner
practise the thing that matters most: choosing what to say in a real conversation and seeing where it leads.

## Decision

- **Terminal Labs are required only where a Subject says so.** A Subject has `terminalLabs: required | optional`
  (default `required`). Technology and Development Fundamentals stay `required`; Leadership & Management is
  `optional`. Like the Cloud Lesson and code-caption rules, this is a technical-only rule, so the platform stays
  Subject-agnostic (PRD §5.9).
- **A new Challenge type, `scenario`**: a short branching conversation, configured in the Lesson's existing
  `src/content/challenges/<course>/<lesson>.yaml`, never coded.
  - It is a graph of **nodes**. Each node has an `id`, a `speaker` and `text`, then either `options` (the Learner's
    choices) or an `ending`.
  - Each Option has `text`, a `grade` (`best`, `okay` or `poor`), `feedback` and `next` (a node id). Branches may
    join up again, so authoring doesn't grow out of control.
  - Each ending has an `outcome` (`good`, `mixed` or `poor`) and closing text. A Learner always reaches an ending, and
    poor choices lead to a worse ending, never a dead stop.
  - Feedback is shown straight after each choice, saying why it was best, okay or poor.
  - Score: best = 2 points, okay = 1, poor = 0, divided by the points on the best path, then mapped to the usual Star
    Rating thresholds. Like every Challenge it earns points and never counts towards a Quiz.
- **Build-time rules** (ADR 0004). The build fails if a Scenario:
  - has a node that can't be reached from the start, or a path that never reaches an ending;
  - has a loop;
  - has a decision with no `best` Option, or with fewer than 2 or more than 4 Options;
  - is more than 5 decisions deep on any path.
- **In every Leadership & Management Lesson, a Scenario takes the Terminal Lab's place** as the Lesson's main
  hands-on practice. Each Lesson has exactly one Scenario to start with, which the build checks for, and may add
  other Challenges alongside it.
- **Accessibility** (ADR 0012):
  - The conversation so far stays on screen as a growing transcript.
  - Options are a radio group with a **Confirm** button, so a stray click or key press never commits a choice.
  - Feedback is announced in a polite live region.
  - Read Aloud reads the Scenario's lines in the Learner's chosen voice. There is no multi-voice dialogue for now.
- **HR Callout**: a standard, fixed-wording note saying "this depends on your organisation's policies and local
  law: talk to your HR team". A Lesson that sets `hrCallout: true` must place `<HrCallout />` at the Step where the
  topic arises, and the build checks it's there. Lessons stay jurisdiction-neutral and don't teach legal process.

## Consequences

- Leadership & Management Lessons can be authored as content only, and the Scenario type is available to any Subject
  (for example, an incident call in a technical Course).
- Scenario writing is real work: good Options must be plausible, and feedback must explain the trade-off, not just
  say "wrong". A recurring Learn Café cast (in `docs/`) keeps characters consistent across Lessons.
- A Lesson in an `optional` Subject has no Terminal Lab, so its Overview talks about the Scenario instead.
- A guided-writing practice component (such as drafting SBI feedback one prompt at a time) was considered and
  deferred. Reflection prompts go in Reading & Writing Preference Blocks for now, answered in Notes.
