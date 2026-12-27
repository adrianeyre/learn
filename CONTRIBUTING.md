# Contributing to Learn

Thank you for helping! Learn's content lives as files in this repository. You write a file, open a pull request, and
the build checks it for you. Words in **bold capitals** like **Lesson** have exact meanings, listed in
[`GLOSSARY.md`](GLOSSARY.md).

- Repository: https://github.com/adrianeyre/learn
- Set-up and commands: [`README.md`](README.md)
- What we're building and why: [the PRD](docs/product-requirements-document/0001-learn-platform.md)

## How to write

- **Use plain English.** Aim for a reading age of about 12: short sentences, everyday words, one idea at a time.
- **Explain new terms** the first time you use them, and put them in **bold**.
- **Assume no prior knowledge.** If a Lesson needs background, list it as a Recommended Lesson rather than repeating it.
- **Never lock anything.** Recommendations are advice, never requirements.
- **Name vendors, don't brand them.** Write "Docker" or "AWS", but don't use their logos.
- **Accessibility comes first.** Every change must meet WCAG 2.2 AA
  ([ADR 0012](docs/architectural-decision-record/0012-wcag-2-2-aa-is-release-blocking.md)). The PR template has a
  checklist, and before every release someone works through the
  [manual accessibility checklist](docs/accessibility-checklist.md) (screen readers, keyboard, zoom, forced colours and
  reduced motion). See [Testing accessibility](#testing-accessibility).

If you break a rule, `pnpm build` (and CI) stops and tells you the file and the rule, for example:

```text
src/content/lessons/docker/volumes.mdx:21 [code-caption] code block has no caption
```

## Where things live

```text
src/content/
├── subjects/<subject>.yaml          Subjects, e.g. technology.yaml
├── courses/<course>.yaml            Courses, e.g. docker.yaml
├── lessons/<course>/<lesson>.mdx    Lessons, e.g. lessons/docker/why-containers.mdx
├── questions/<course>/<lesson>.yaml Each Lesson's Question Pool
├── challenges/<course>/<lesson>.yaml Each Lesson's Challenges
├── labs/<course>/<lesson>.yaml      Each Lesson's Terminal Labs (where its Subject needs them)
├── videos/<course>.yaml             Narration script of the Course's overview video
├── videos/<course>/<lesson>.yaml    Narration scripts of the Lessons that have a video
└── cheatsheets/<course>/<slug>.mdx  Cheatsheets
src/scenes/                          3D Scenes, written in code, played as "How it fits together" clips
public/scenes/                       Scene fallback pictures, shown where WebGL isn't available
public/videos/                       Video thumbnails
public/models/                       GLB models, only where truly needed (≤ 2 MB each)
docs/templates/                      Templates to copy: lesson.mdx, labs.yaml, questions.yaml, challenges.yaml
docs/learn-cafe-team.md              The Learn Café team: the cast of every Leadership & Management Lesson
```

File names are **slugs**: lowercase words joined by hyphens, such as `why-containers`. The slug becomes the URL, so
choose it carefully. Course URLs never include the Subject: `/courses/docker/why-containers/`
([ADR 0014](docs/architectural-decision-record/0014-flat-course-urls-independent-of-subject.md)).

## Subject

A **Subject** groups Courses, such as Technology. Each Subject is a YAML file in `src/content/subjects/`:

```yaml
title: Technology
summary: One or two sentences about the Subject.
order: 1 # position on the home page; lower comes first
terminalLabs: required # optional; `required` (the default) or `optional`
scenarios: optional # optional; `optional` (the default) or `required`
```

A Subject only appears on the site once one of its Courses is released.

Two fields set rules for every Lesson in the Subject
([ADR 0019](docs/architectural-decision-record/0019-scenario-challenges-and-terminal-labs-for-technical-subjects-only.md)):

- **`terminalLabs`**: with `required` (the default), every Lesson needs at least one [Terminal Lab](#terminal-lab).
  Subjects that teach tools or code (Technology, Development Fundamentals) keep it. A Subject with nothing to type,
  such as Leadership & Management, sets `optional`: its Lessons need no labs file, though they may still use a Lab.
- **`scenarios`**: with `required`, every Lesson has exactly one [Scenario](#scenario) as its main hands-on
  practice. Leadership & Management sets it; the default is `optional`.

## Course

Each **Course** is a YAML file in `src/content/courses/`. Its file name is the Course slug, and it must be unique.

```yaml
subject: technology # exactly one known Subject
title: Docker
order: 5 # place in the Subject's learning path (lower first); unique, and after any Recommended Course in the Subject
summary: One or two sentences saying what the Learner gets from this Course.
overview: | # "About this Course": a few paragraphs, separated by blank lines
  What the Course covers, who it is for and how it is taught. Only `inline code` and
  [links](https://github.com/adrianeyre/learn) are formatted.
topicTags: [Containers, DevOps] # at least one
recommendedCourses: [] # Course slugs that help to take first (advice only)
lessons: # Lesson slugs, in the order shown on the Course page
  - why-containers
cheatsheets: [] # Cheatsheet slugs in this Course
released: false # set to true only when every Lesson and Cheatsheet is finished
upcoming: # planned but not written yet, by title; shown on the Course page as "Coming soon"
  lessons: [Docker Compose]
  cheatsheets: [Dockerfile Reference]
# ogImage: /og/custom.png  # optional; one is generated otherwise
# youtubeId: abcdefghijk    # optional; the Course's overview video on YouTube (docs/videos.md)
```

A Course appears on the site only when it is complete (PRD §10), so **the build fails if a released Course still has
`upcoming` Lessons or Cheatsheets**. Add each Lesson to `lessons:` (and remove it from `upcoming:`) as you write it. The
one exception is `earlyRelease: <reason>`, for a Course with a strong reason to go live before it is finished. Docker,
the first Course, used it while every platform feature was built and proven on it; no Course needs it now. Remove it
once `upcoming` is empty (the build reminds you).

Recommended Courses also build the **Suggested Paths** on the Subject page, e.g. Docker → Kubernetes Fundamentals →
Kubernetes in the Cloud: one for each chain, with Courses on no chain that need nothing first listed as Courses to
start with. A Course whose Recommended Courses are all in other Subjects, such as LangGraph, gets a path that crosses
Subjects. The build fails if a Course names an unknown Subject or Course, or lists a Lesson that
doesn't exist.

## Practice Repository

Some Courses need a small codebase of their own, such as Git's café menu or SOLID's café ordering system. That is a
**Practice Repository**: a folder at the top of this repository (`src/practice/git-practice/`, `src/practice/solid-practice/`,
`src/practice/eda-practice/`, `src/practice/tdd-practice/`, `src/practice/patterns-practice/`, `src/practice/ddd-practice/`, `src/practice/cli-practice/`, `src/practice/networking-practice/`, `src/practice/api-practice/`, `src/practice/secure-practice/`, `src/practice/dsa-practice/`, `src/practice/sql-practice/`, `src/practice/db-practice/`, `src/practice/clean-practice/`, `src/practice/debug-practice/`, `src/practice/terraform-practice/`, `src/practice/observability-practice/`, `src/practice/architecture-practice/`, `src/practice/redis-practice/`, `src/practice/fp-practice/`, `src/practice/concurrency-practice/`, `src/practice/oop-practice/`, `src/practice/llm-practice/`, `src/practice/agents-practice/`, `src/practice/llmapp-practice/`, `src/practice/langgraph-practice/`) with a `setup.sh` that builds it on the Learner's own computer, a `README.md` saying how, and a
`test.sh` that checks every exercise the Lessons rely on. CI runs `test.sh` on every change. Give every commit a fixed author and date, so commit
ids match the Lessons on every computer, and add a tag for each Lesson's starting point, so Lessons can be taken in
any order. Terminal Labs show output from the Practice Repository, so run their commands for real again whenever it
changes. Link to its README from the Course `overview`. Use the Python standard library and pinned developer tools
only, unless a library is what the Course teaches, such as FastAPI in API Design, the OpenTelemetry SDK in Observability the MCP Python SDK in AI Agents & Tool Use, or LangGraph, its SQLite checkpointer, LangChain and the LangGraph CLI in LangGraph
([ADR 0020](docs/architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)). The AI Courses never call a
real model in their Labs: their Practice Repositories include the **Practice Model**, a small scripted stand-in for an
LLM that is free, offline and gives the same output every run, with authored answers for every prompt a Lab sends
([ADR 0023](docs/architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)). Add an
authored answer to its `model/` folder for each new prompt; CI fails a Lab whose prompt has none. LangGraph uses it through a chat-model adapter, and never prints LangGraph's random ids
([ADR 0024](docs/architectural-decision-record/0024-langgraph-taught-with-the-practice-model.md)); after changing it, run
`python src/practice/langgraph-practice/check_labs.py` to replay every Lab. A Practice Repository for a tool, such as Terraform's, pins the tool's providers and images
exactly instead, and keeps any paid cloud resources to the Course's Cloud Lessons
([ADR 0021](docs/architectural-decision-record/0021-terraform-taught-with-the-docker-provider.md)).

## Lesson

Copy [`docs/templates/lesson.mdx`](docs/templates/lesson.mdx) to `src/content/lessons/<course>/<lesson>.mdx`, then add
the slug to `lessons:` in the Course file. A unit test checks that the template itself passes validation.

A Lesson is bite-size but meaningful: usually 10–20 minutes including its Terminal Lab or Scenario. It has
frontmatter, then an **Overview**, then **Steps** (with at least one **Terminal Lab** inside them, where the Subject
has `terminalLabs: required`), then **Key Points**. Alongside it, every Lesson needs a
[Question Pool](#question-pool) and at least one [Challenge](#challenge) in their own files, plus
[Terminal Labs](#terminal-lab) where its Subject needs them; the build fails without them. A Leadership & Management
Lesson has a [Scenario](#scenario) instead of a Terminal Lab: see
[Leadership & Management Lessons](#leadership--management-lessons).

**Teach first, test last.** A Lesson explains and shows before it asks anything: the Overview sets the scene, each Step
teaches one idea with an example, and the Terminal Lab walks the Learner through the commands. The Lesson page adds the
Challenges and the Lesson Quiz after the Key Points, for every Learner.

### Frontmatter

| Field                | Required  | What it's for                                                                        |
| -------------------- | --------- | ------------------------------------------------------------------------------------ |
| `title`              | Yes       | The Lesson's name                                                                    |
| `description`        | Yes       | One or two sentences; also the page description for search engines                   |
| `estimatedMinutes`   | Yes       | Whole minutes, 1–30                                                                  |
| `lastVerified.date`  | Yes       | When you last checked the Lesson is accurate, as `YYYY-MM-DD`                        |
| `lastVerified.tools` | Sometimes | Tool versions you checked against. **Required if the Lesson has any code**           |
| `recommendedLessons` | No        | Helpful Lessons, in any Course, written `<course>/<lesson>`                          |
| `relatedCheatsheets` | No        | Cheatsheet slugs from this Course                                                    |
| `cloud`              | No        | `true` if the Lesson creates paid cloud resources                                    |
| `hrCallout`          | No        | `true` if the Lesson touches employment policy or law: see [HR Callout](#hr-callout) |
| `youtubeId`          | No        | The id of the Lesson's video on YouTube: see [Videos](docs/videos.md)                |

### Overview

Every Lesson starts with exactly one `<Overview>` of **2–6 paragraphs** (3–4 is typical), before the first Step. It is
always shown, above the Step navigation. Say what the topic is, why it matters, where you meet it in real work, how it
connects to the Lessons around it, and what the Learner will do in the Terminal Lab. In a Cloud Lesson it comes straight
after the `<CostCallout>`.

```mdx
<Overview>
A container packs an app with everything it needs…

In the Terminal Lab you'll check Docker is installed and run your first container.

</Overview>
```

If the Lesson has a 3D Scene (`src/scenes/<course>/<lesson>`), a short "How it fits together" clip of it plays under
the Overview automatically. See [Scene](#scene).

### Steps

A Lesson's story is split into **Steps**. The Learner moves through them with Next and Back (or the arrow keys)
([ADR 0006](docs/architectural-decision-record/0006-steps-advanced-by-buttons-not-scroll.md)). Each Step teaches one
idea properly: a few short paragraphs, a concrete example and, where it helps, real command output.

```mdx
<Step id="pack-it" title="Pack the app with what it needs">
  Explain one idea here.
</Step>
```

- `id` is a slug, unique within the Lesson. It appears in the URL (`#step-pack-it`).
- Put `<Step …>` and `</Step>` on their **own lines**, at the top level (not inside other elements).
- Every Step needs a `title`.

### Code blocks

Every fenced code block needs a **caption**. It labels the block, and Read Aloud says "Code example: <caption>" instead
of reading the code out:

````mdx
```bash caption="Check which version of Docker is installed"
docker --version
```
````

Each code block gets a copy button automatically. Build commands on the shared **Sample App** where you can. If a
Lesson contains any code, `lastVerified.tools` must list the versions you used.

### Key Points

End every Lesson with exactly one `<KeyPoints>` block holding a list of **3–5** points:

```mdx
<KeyPoints>- First thing to remember. - Second thing to remember. - Third thing to remember.</KeyPoints>
```

### Cloud Lessons

A **Cloud Lesson** (`cloud: true`) creates resources that cost money, so it must start with a `<CostCallout>` and end
with a `<CleanUpStep>` that deletes everything it created. The build fails otherwise, and also fails if a Lesson that
isn't a Cloud Lesson uses either one.

```mdx
<CostCallout>This Lesson creates a small GKE cluster. Expect it to cost about £0.10 an hour while it runs.</CostCallout>

<Step id="create-cluster" title="Create a cluster">
  …
</Step>

<CleanUpStep id="clean-up" title="Clean up">
  Delete the cluster so you stop paying for it.
</CleanUpStep>
```

`<CleanUpStep>` is a Step like any other (it needs an `id` and `title`), shown with a clear
"Clean-up Step" label.

### HR Callout

An **HR Callout** is a standard note telling the Learner that what they can do depends on their organisation's
policies and local law, so they should talk to their HR team. Its wording is fixed, so you can't change it. Lessons
stay jurisdiction-neutral: never state employment law or teach a legal process.

Set `hrCallout: true` in the frontmatter and place `<HrCallout />` (with nothing inside) directly inside the Step
where the topic arises:

```mdx
<Step id="when-its-an-hr-matter" title="When it's an HR matter">
Most disagreements you can help settle yourself. Some you shouldn't handle alone…

<HrCallout />
</Step>
```

Use it when a Lesson touches:

- **performance problems** that could lead to a formal process;
- **grievances**: a formal complaint by or about someone;
- **conflict that may involve misconduct**, such as bullying, harassment or discrimination, or anything to do with
  **protected characteristics** (such as age, disability, race, religion, sex or sexual orientation);
- anything else where the right answer depends on a contract, a policy or the law, such as pay, hours or leave.

The build fails if a Lesson sets `hrCallout: true` without an `<HrCallout />`, has more than one, or puts it outside a
Step. Using `<HrCallout />` without the flag is a warning. It has its own 🔊 Read aloud button, like the Cost Callout.

### Read Aloud

Every Step, the Key Points, every Cheatsheet section, Quiz Questions and Explanations, Hotspot explanations and Course
and Lesson card descriptions get a 🔊 **Read aloud** button automatically, and Learners can read the whole Lesson Step
by Step. The sentence being read is highlighted. Code blocks are announced by their caption ("Code example: …") rather
than read out, which is one more reason every code block needs a good caption. Short `inline code` is spelt out
(`--rm` becomes "dash dash rm"). If something reads badly, wrap it in an element with `data-say` to say what should
be spoken instead, for example `<abbr data-say="Kubernetes">K8s</abbr>`.

### Terminal Lab

A **Terminal Lab** is a guided walkthrough in a pretend terminal
([ADR 0015](docs/architectural-decision-record/0015-terminal-labs-and-3d-clips.md)). For each Lab Step the Learner
reads a short guide explaining a command, types it, and sees exactly what a real terminal would print, followed by an
explanation of the output. Nothing is installed and nothing can break, so it is also how Cloud Lessons are practised
without paying.

Write a Lesson's Labs in `src/content/labs/<course>/<lesson>.yaml` (copy
[`docs/templates/labs.yaml`](docs/templates/labs.yaml)) and place each one inside a Step:

```mdx
<Step id="first-container" title="Run your first container">
Explain the idea first…

<TerminalLab id="first-container" />
</Step>
```

Each Lab has an `id`, `title`, `intro` (the scenario), a starting `prompt` and 3–15 `steps`. Each Lab Step has:

| Field     | What it's for                                                                                |
| --------- | -------------------------------------------------------------------------------------------- |
| `guide`   | **Required.** What the command does and what each part means, shown before the Learner types |
| `task`    | What to type, naming the exact command: "Type `docker ps` and press Enter."                  |
| `hint`    | Extra help, shown on request or after two wrong tries (a common typo, the short form)        |
| `accept`  | Accepted spellings; the first is the model answer "Show me" fills in                         |
| `output`  | Exactly what the real tool prints, for the versions in `lastVerified.tools`                  |
| `explain` | What the output means, shown after the command runs                                          |
| `prompt`  | Optional: the prompt from this Step on, e.g. after `cd` or opening a shell in a container    |

Commands are compared after collapsing spaces, dropping a leading `$ ` and treating `'` and `"` alike. Optional
`extras` are commands that work at any time (such as `ls`) without moving the Lab on. A Lab is never a test: always
show the command before asking for it. Finishing a Lab earns its `points` (default 30). The build fails if a Lesson has
no Lab (in a Subject with `terminalLabs: required`), a `<TerminalLab id>` names a Lab that isn't in the file, or a Lab
isn't placed exactly once.

### Try it yourself

Wrap commands the Learner can run themselves in `<TryIt>`. It is a disclosure that is open for Hands-on Learners and
collapsed (never hidden) for everyone else:

````mdx
<TryIt>

```bash caption="Run a tiny test container that prints a greeting"
docker run --rm hello-world
```

</TryIt>
````

## Scene

A **Scene** is a 3D model that shows how the parts of a concept fit together. It plays as a short
**"How it fits together" clip** under a Lesson's Overview: each state is one shot with a caption, with Play/Pause,
Back, Next and Replay. It never plays by itself for Learners who prefer reduced motion, and pauses when scrolled out of
view. A Lesson gets its clip automatically when a Scene with the id `<course>-<lesson>` exists. Scenes are built in code from simple shapes, not modelled in a 3D
tool ([ADR 0005](docs/architectural-decision-record/0005-code-built-scenes-with-glb-as-exception.md)). See
[`src/scenes/docker/why-containers.tsx`](src/scenes/docker/why-containers.tsx) for a complete example.

A Scene is two files: plain data (no 3D code) and the 3D model.

1. Create `src/scenes/<course>/<name>.meta.ts` and default-export `defineSceneMeta({ … })` with:
   - `title`: what the Scene shows, used as its accessible name;
   - `fallback`: a static picture of the Scene, `{ image: '/scenes/<id>.svg', alt: '…' }`. Put the image in
     `public/scenes/`. It's the clip's poster while it loads, and is shown with every caption where WebGL isn't
     available;
   - `initial`: the opening shot's camera and caption;
   - `steps`: the clip's shots, **in the order they play**. Each has a `camera` (`position` and `target`), optional
     `highlight` (object ids), an optional `keyTerm` (labelled on the shot for Visual Learners) and a plain-text
     `description`, the shot's caption. Make each caption useful on its own;
   - `hotspots`: kept for older Scenes; clips don't show them.
2. Create `src/scenes/<course>/<name>.tsx` and default-export `defineScene({ ...meta, Model })`. `Model` is a React
   component that draws the Scene from primitives in
   [`src/components/scene/primitives.tsx`](src/components/scene/primitives.tsx). It receives the current shot's id as
   `stepId`, a `highlight` set and `reducedMotion`, which must make objects jump straight to their end state.
3. Add the meta to `src/scenes/manifest.ts` and a loader to `src/scenes/registry.ts`, with the id `<course>-<lesson>`.

Clips only download when they scroll into view, and only one 3D canvas runs per page.

### GLB models

Use a GLB model only where realism truly helps. Put it in `public/models/` and add it to the `Model` with
`<GlbModel url="/models/<name>.glb" position={[0, 0, 0]} />` from `src/components/scene/GlbModel.tsx`. It loads only
when the clip is showing, with a stand-in box and a "Loading 3D model…" message until then. **The build fails on any
GLB over 2 MB.**

## Challenge

A **Challenge** is a small, scored, hands-on task. Every Lesson needs at least one, configured (not coded) in
`src/content/challenges/<course>/<lesson>.yaml`. Copy [`docs/templates/challenges.yaml`](docs/templates/challenges.yaml)
to start. There are four types:

| `type`     | What the Learner does                           | What you write                                                                           |
| ---------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `order`    | Puts items in the right order                   | `items`: 3–8 items in the **correct** order (Learners see them shuffled)                 |
| `place`    | Places each item on the right target            | `targets` (2–6, each `id` + `label`) and `items` (2–8, each `id`, `label`, `target`)     |
| `connect`  | Joins items on the left to items on the right   | `from` and `to` (each `id` + `label`) and `connections`: every correct `[from, to]` pair |
| `scenario` | Chooses what to say in a branching conversation | `nodes`: see [Scenario](#scenario)                                                       |

Every Challenge also has an `id` (unique in the Lesson), a `title`, short `instructions`, and optional `points`
(default 20). Each type works by dragging (mouse or touch), by selecting an item then a target without dragging, and by
keyboard alone, and announces every change. Challenges earn points but never affect Lesson completion or Quiz scores.
Challenge text is shown as plain text, so don't use Markdown such as backticks.

### Scenario

A **Scenario** is a short branching conversation
([ADR 0019](docs/architectural-decision-record/0019-scenario-challenges-and-terminal-labs-for-technical-subjects-only.md)).
The Learner reads what someone says, chooses a reply from 2–4 **Options**, and sees straight away whether it was
**best**, **okay** or **poor**, and why. The conversation carries on from their choice until it reaches a **good**,
**mixed** or **poor** ending. Every path reaches an ending: a poor choice leads somewhere worse, never to a dead stop.

The conversation is a list of **nodes**, starting with the first. Each node has an `id`, a `speaker` and `text`, then
**either** `options` **or** an `ending`:

```yaml
challenges:
  - id: first-week-bug
    type: scenario
    title: Just fix it yourself?
    instructions: It's your first week as team lead. Kwame, the app developer, has a bug he's stuck on.
    points: 30
    nodes:
      - id: start
        speaker: Kwame (app developer)
        text: The basket total is wrong again. You wrote this bit, so can you just fix it? You'd be quickest.
        options:
          - text: Sure, leave it with me. I'll do it tonight.
            grade: poor
            feedback: It's quick today, but Kwame learns nothing and you become the person every bug waits for.
            next: you-fix-it
          - text: Let's look at it together for twenty minutes, and you drive.
            grade: best
            feedback: Kwame keeps ownership and learns the tricky part, and you share what you know without taking over.
            next: pairing
          - text: It's your code now. You'll work it out.
            grade: okay
            feedback: Right that he owns it, but with no support he may stay stuck, and he may stop asking.
            next: pairing # two Options may lead to the same node: branches rejoin
      - id: pairing
        speaker: Kwame (app developer)
        text: OK. I think it's the discount rounding. Can I try a fix and show you before I release it?
        options:
          - text: Yes. Ping me when the tests pass and we'll look at it together.
            grade: best
            feedback: You agree a clear check-in without taking the work back.
            next: good-ending
          - text: Just send it to me and I'll finish it off.
            grade: poor
            feedback: Taking it back undoes the trust you've just built.
            next: you-fix-it
      - id: good-ending
        speaker: What happens
        text: Kwame fixes the bug that afternoon and shows you the test he added.
        ending:
          outcome: good
          text: Kwame owns the fix and knows the tricky code now. Next time he won't need you.
      - id: you-fix-it
        speaker: What happens
        text: You fix it at 11 at night. The next bug in that code also lands on your desk.
        ending:
          outcome: poor
          text: The bug is fixed, but you've taught the team that you're the one who fixes things.
```

| Field            | What it's for                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------- |
| `id`             | Unique in the Scenario; Options name it in `next`                                        |
| `speaker`        | Who says the line. Tag a person with their role the first time: `Rosa (senior barista)`  |
| `text`           | What they say, or for "What happens", what happens                                       |
| `options`        | 2–4 choices, each with `text`, `grade` (`best`, `okay` or `poor`), `feedback` and `next` |
| `ending.outcome` | `good`, `mixed` or `poor`                                                                |
| `ending.text`    | How it turned out, and what made the difference                                          |

**Scoring**: best = 2 points, okay = 1, poor = 0, divided by the points on the best path (a `best` Option at every
decision; a longer detour can't score more than 100%), gives a percentage and the
usual Star Rating (3 stars at 90%, 2 at 70%). The Learner earns that share of the Scenario's `points` (best kept).

**The build fails if** a node can't be reached from the start, a choice leads back to an earlier node (a loop), a
node has neither Options nor an ending, a decision has no `best` Option or fewer than 2 or more than 4 Options, a
`next` names an unknown node, or any path is more than **5 decisions** deep. Errors name the file, the Challenge and
the node.

Writing a good Scenario:

- **Keep it to 3–5 decisions** on the main path. Short conversations are replayed; long ones are abandoned.
- **Make every Option plausible.** Poor Options should be things a well-meaning new manager might really say: doing
  it themselves, avoiding the conversation, being too blunt or too vague. No cartoon villains.
- **Grade the trade-off, not the tone.** An `okay` Option is usually right in part: right aim, wrong timing, or
  kind but unclear.
- **Feedback explains why**, in one or two sentences: what this choice gets right, what it costs, and what would be
  better. Never just "Wrong".
- **Rejoin branches** so the file doesn't grow out of control: an `okay` and a `best` Option can lead to the same
  next node, with the difference shown in the feedback and the ending.
- **Endings show consequences.** A `good` ending isn't a reward; it shows what the better choices made possible.
  Usually have one ending of each outcome.
- **Use the [Learn Café team](docs/learn-cafe-team.md)**, consistently, and "What happens" for narration.

The Scenario plays on the Practise page like any Challenge. The conversation stays on screen as a transcript, Options
are a radio group committed only with **Confirm**, feedback is announced to screen readers, and 🔊 Read aloud reads
the conversation so far.

## Leadership & Management Lessons

People-skills Lessons use everything above, with a few differences
([PRD §10.1](docs/product-requirements-document/0001-learn-platform.md#101-shared-content-rules)):

- **No Terminal Labs.** The Subject has `terminalLabs: optional`, so there is no labs file and no `<TerminalLab>`.
  Its `scenarios: required` means each Lesson has exactly one [Scenario](#scenario), plus `place`, `connect` or
  `order` Challenges where they fit. **The Overview talks about the Scenario** instead of a Lab: who the Learner
  will talk to and what they'll practise.
- **Last Verified is a date only** (no `tools`), reviewed every year.
- **Use the [Learn Café team](docs/learn-cafe-team.md).** The Learner is the newly promoted team lead. Keep each
  person's role, tenure and storylines as the cast note says.
- **Teach open, cited models.** Name the model and where it comes from the first time: for example, SBI
  (Situation–Behaviour–Impact) from the Center for Creative Leadership, GROW from Sir John Whitmore, or the Eisenhower
  matrix. Mention proprietary or trademarked systems only briefly with a further-reading link; never reproduce them.
- **Stay jurisdiction-neutral.** Never state employment law. Where a topic touches policy or law, set
  `hrCallout: true` and add an [HR Callout](#hr-callout).
- **Question Pools are about two-thirds situational judgement**: "What's the best next step?" questions set in the
  café, whose Explanations say why the other Options are weaker. See the example in [Question Pool](#question-pool).
- **Reflection prompts go in a Reading & Writing Preference Block**, asking the Learner to think about their own
  team and write their answer in Notes. Every Lesson has at least one.
- **Scenes only where there is a structure to show**, such as the delegation ladder or the Eisenhower matrix. Most
  Lessons have none.

```mdx
<PreferenceBlock for="reading-writing" title="Reflect: where does your time go?">

Look back at your last week. Write down three things you did that someone on your team could have done instead. For
each, what stopped you handing it over? Jot your answers in **Take notes**.

</PreferenceBlock>
```

## Preference Block

A **Preference Block** is optional Lesson content for one **Learning Preference** (Visual, Listening, Reading & Writing
or Hands-on). It is shown first or expanded for Learners with that preference, and collapsed (never hidden) for
everyone else ([ADR 0011](docs/architectural-decision-record/0011-learning-preference-changes-emphasis-only.md)).
Give it the preference (`visual`, `listening`, `reading-writing` or `hands-on`) and a `title` saying what it adds:

```mdx
<PreferenceBlock for="hands-on" title="See the container come and go">

Run `docker container ls --all` before and after the test container.

</PreferenceBlock>
```

Put it inside the Step it belongs to. The build fails on an unknown preference or a missing `title`. Never put
anything a Learner needs only in a Preference Block: every Learner must be able to finish the Lesson without it.

## Question Pool

Each Lesson has a **Question Pool** in `src/content/questions/<course>/<lesson>.yaml`. Copy
[`docs/templates/questions.yaml`](docs/templates/questions.yaml) to start.

```yaml
questions:
  - prompt: What does `docker ps` show?
    options:
      - text: The containers that are running
        correct: true
      - text: Every image on your computer
      - text: The Docker version
    explanation: '`docker ps` lists running containers. Add `-a` to include stopped ones.'
```

The build fails unless:

- the pool has **at least 8** Questions;
- every Question has **3–4 Options** with exactly **one** `correct: true`;
- every Question has an **Explanation** of why the correct Option is right.

In a Leadership & Management Course, about two-thirds of Questions are **situational judgement**: a short café
situation and "what's the best next step?". The Explanation says why the best Option is best **and** why each other
Option is weaker, because the weaker ones are often half right:

```yaml
- prompt: In a 1:1, Mei says everything is fine, but she has looked worried all week. What's the best next step?
  options:
    - text: Say what you've noticed, kindly, and ask an open question such as "How are you finding the weekend shifts?"
      correct: true
    - text: Take her word for it and move on to the rota
    - text: Tell her you can see something is wrong and she needs to tell you what it is
    - text: Ask Rosa whether Mei has said anything to her
  explanation: >-
    Naming what you've noticed, then asking an open question, gives Mei an easy way in without pressure. Moving on
    misses the signal; insisting puts her on the spot; asking Rosa goes behind Mei's back.
```

Prompts, Options and Explanations can use `inline code` and short fenced code blocks (use `prompt: |` for more than one
line). Quote any text that starts with a backtick. Add `pinnedLast: true` to Options like "All of the above" so they
stay last when the Options are shuffled. A Lesson Quiz draws 5 Questions at random, and a Course Quiz draws 15 spread
across all the Lessons ([ADR 0007](docs/architectural-decision-record/0007-quiz-randomisation.md)), so write
believable distractors and never rely on Option position. Passing (70% or more) marks the Lesson as completed.

## Cheatsheet

A **Cheatsheet** is a printable summary of one theme of a Course, such as "Docker CLI Essentials". It is written as MDX
in `src/content/cheatsheets/<course>/<slug>.mdx` with `title`, `description` and `lastVerified`, and is built into both
a web page and an A4 PDF of at most 2 pages
([ADR 0009](docs/architectural-decision-record/0009-cheatsheet-pdfs-generated-at-build-time.md)). Code blocks need
captions, just like in Lessons. Add the slug to `cheatsheets:` in the Course file, and to `relatedCheatsheets:` in
the Lessons it summarises.

````mdx
---
title: Docker CLI Essentials
description: The everyday Docker commands for checking your set-up, running containers and working with images.
lastVerified:
  date: 2026-12-02
  tools:
    Docker Engine: '29.10'
---

## Check your set-up

```bash caption="Show the Docker version"
docker --version
```

## Run containers

| Command                 | What it does                       |
| ----------------------- | ---------------------------------- |
| `docker run --rm IMAGE` | Remove the container when it stops |
````

- Each `##` heading starts a section with its own 🔊 Read aloud button and a PDF bookmark. Keep headings plain text.
- Tables and short code blocks work best. Keep it to two A4 pages: **the build fails if the PDF is longer**, or if it
  isn't tagged with a document outline and the en-GB language.

The PDF is printed by Chromium at the end of `pnpm build` and saved next to the page, so building needs Chromium
installed (`pnpm exec playwright install chromium`). The web page is the fully accessible version; CI also checks the
PDFs with [veraPDF](https://verapdf.org/) against PDF/UA and reports any issues as a warning.

## Testing accessibility

CI checks a lot for you (`pnpm test:e2e`), on every page in the build:

- **axe** (WCAG 2.2 AA rules) in light and dark themes, failing on any violation;
- the **whole Tab order**: every stop has a visible focus indicator, isn't hidden behind anything, and focus never
  gets stuck ([`tests/e2e/keyboard.spec.ts`](tests/e2e/keyboard.spec.ts));
- **reflow** at 320 px with no horizontal scrolling, and **forced colours** (Windows high contrast) with every
  control still outlined and focus still visible;
- **keyboard-only journeys** through the Quiz, every Challenge type, Lesson Steps and the welcome screen.

When you write a keyboard test, use the helpers in [`tests/e2e/keyboard.ts`](tests/e2e/keyboard.ts) and never
`click()` or `focus()`:

| Helper                       | What it does                                                                      |
| ---------------------------- | --------------------------------------------------------------------------------- |
| `tabTo(page, locator)`       | Presses Tab until `locator` has focus; fails, listing the stops, if it never does |
| `tabAndPress(page, locator)` | `tabTo`, then Enter (or Space)                                                    |
| `press(page, key)`           | Presses a key on whatever has focus                                               |
| `expectVisibleFocus(page)`   | The focused element shows a focus indicator, is in view and isn't covered         |
| `walkTabOrder(page)`         | Tabs through the whole page checking every stop, and proves there's no trap       |

Automated checks can't hear a screen reader or judge a zoomed layout, so a person also works through the
[manual accessibility checklist](docs/accessibility-checklist.md) before every release.

## Releases and commit messages

Every merge into `main` that passes CI can make a release. [semantic-release](https://semantic-release.org) reads the
commit messages since the last release, written as [Conventional Commits](https://www.conventionalcommits.org), and
picks the next version:

| Commit message starts with                         | Release | Example                                          |
| -------------------------------------------------- | ------- | ------------------------------------------------ |
| `fix:`                                             | patch   | `fix: keep the Quiz's focus on the first Option` |
| `feat:`                                            | minor   | `feat: release the Terraform Course`             |
| `feat!:`, or a `BREAKING CHANGE:` line in the body | major   | `feat!: move every Course under /learn/`         |

Anything else, such as `docs:`, `test:` or `chore:`, or a message without a type, makes no release. The release
writes the new version into `package.json` and the notes into `CHANGELOG.md`, so don't edit either by hand. The
footer shows the version as **Version: x.y.z**, and clicking it opens the changelog. The workflow is
`.github/workflows/release.yml` and the settings are in `release.config.js`.

## Keeping this guide up to date

When you add a new kind of content or a new rule, update this file in the same pull request.
