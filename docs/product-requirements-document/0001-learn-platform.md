# PRD 0001: Learn — interactive training course platform

|                |                                     |
| -------------- | ----------------------------------- |
| **Status**     | Accepted                            |
| **Date**       | 2026-12-02                          |
| **Owner**      | Adrian Eyre                         |
| **Repository** | https://github.com/adrianeyre/learn |
| **Site**       | https://learn.adrianeyre.co.uk      |

Terminology follows [`GLOSSARY.md`](../../GLOSSARY.md). Architectural decisions are recorded in [`docs/architectural-decision-record`](../architectural-decision-record/).

## 1. Summary

Learn is a free, fun, interactive training site. Each **Course** is split into bite-size **Lessons** that a **Learner** can start in any order. Lessons explain concepts with interactive 3D **Scenes** driven by **Steps**, let Learners try things through hands-on **Challenges**, and finish with randomised multiple-choice **Quizzes**. Any text in a Lesson can be **Read Aloud**. Learners can set a **Learning Preference** so the site puts the approaches they favour first. Each Course offers downloadable PDF **Cheatsheets** of its key learning.

The whole site conforms to **WCAG 2.2 Level AA**.

Courses are grouped into **Subjects**. The first Subject is **Technology**, the second is **Development Fundamentals** and the third is **Leadership & Management**.

Initial Courses in Technology: **Docker**, **Kubernetes Fundamentals**, **Kubernetes in the Cloud** (GKE, EKS, AKS), **Git** and **Kafka**. In Development Fundamentals: **SOLID Principles** and **Event-Driven Architecture**. In Leadership & Management: **Becoming a Manager**.

## 2. Goals

- Make learning technical topics enjoyable through 3D Scenes, Challenges and game-like Quizzes.
- Let Learners dip in anywhere: every Lesson is self-contained and nothing is ever locked.
- Support different ways of learning — seeing, listening, reading and doing — for every Learner, with emphasis tailored to their Learning Preference.
- Be usable by everyone: WCAG 2.2 AA across the whole site, plus Read Aloud for all Lesson text.
- Reinforce learning with immediate, explained Quiz feedback, and give Learners take-away Cheatsheets.
- Run at zero hosting cost on GitHub Pages, with no backend and no personal data.
- Make adding new Courses a matter of writing content files in the repo.

## 3. Non-goals (v1)

- Accounts, sign-in or cross-device Progress sync.
- Analytics or tracking of Learners by the site (it sets no cookies, so no cookie banner is required). A YouTube video loads only after the Learner presses play, beside text saying what YouTube receives and may store ([ADR 0026](../architectural-decision-record/0026-click-to-load-youtube-videos.md)).
- Leaderboards, daily streaks or any social features.
- Offline / PWA support.
- Site search and Course filtering.
- Printable certificates.
- Comments or discussion.
- Translations (English only, `en-GB`).
- Pre-recorded or cloud-generated audio (Read Aloud's voices are made on the device).
- Separate content tracks per Learning Preference.
- In-browser live clusters, terminals or embedded labs.
- Teaching cloud consoles.
- A CMS for non-developer authors.
- "Coming soon" placeholders for unreleased Courses.
- Content for Subjects other than Technology, Development Fundamentals and Leadership & Management.
- Legal or HR process advice for any jurisdiction (Leadership & Management teaches the human skill and points to HR; see §10.1).

## 4. Audience

- **Learners**: anyone wanting to learn the subject, assumed to have no prior knowledge of it. Introductory Lessons are short and skippable.
- **Authors**: the repository owner (and contributors via PR), writing content as files in the repo.

## 5. Content model

```
Subject (e.g. Technology)
└── Course (Topic Tags, Recommended Courses)
├── Lesson (any order; may list Recommended Lessons in any Course)
│   ├── Steps ──drive──▶ Scene (3D, with Hotspots)
│   ├── Challenge (≥ 1, hands-on, inside the Scene)
│   ├── Preference Blocks (optional)
│   ├── Key Points (3–5)
│   ├── Question Pool (≥ 8 Questions)
│   └── Lesson Quiz (5 Questions drawn from the pool)
├── Course Quiz (15 Questions drawn across all Lesson pools)
└── Cheatsheets (one theme each)
```

### 5.1 Course

- Belongs to exactly one Subject. Has a title, summary, Overview (a few paragraphs, which may link to a Practice Repository's instructions), Topic Tags, Open Graph image, ordered list of Lessons, Cheatsheets, and optional Recommended Courses.
- The Course page shows all Lessons as a card grid with completion state, the Course Quiz, Recommended Courses and the Cheatsheets section.

### 5.2 Home page

- One section per Subject that has released Courses, in Subject order (Technology, Development Fundamentals, then Leadership & Management), shown as **tabs**, one Subject at a time, each tab with its Course count. Tabs follow the WAI-ARIA tabs pattern (arrow keys, Home and End); a link to a Subject (`#subject-<id>`) opens its tab, and choosing a tab updates the address. Each tab shows all of its Subject's Courses. Without JavaScript, every Subject and Course is listed in turn.
- Each section shows a card grid of its released Courses with Topic Tags, in the Subject's learning-path order (each Course's `order`, so a Course comes after any Recommended Course in the same Subject). A Course with Recommended Courses shows **"Good to learn … first"** in its card's footer (e.g. Kafka: "Good to learn Docker and Event-Driven Architecture first"). The **Suggested Path** strip (Docker → Kubernetes Fundamentals → Kubernetes in the Cloud) is shown on Subject pages only. A Subject page shows every Suggested Path: one for each longest chain from a Course that recommends nothing in the Subject, through each Course that recommends the one before. A Course whose Recommended Courses are all in other Subjects gets a path that crosses Subjects, shown after the Subject's own (How LLMs Work → Building with LLMs → AI Agents & Tool Use → LangGraph, on Technology's page). Courses on no Suggested Path that recommend nothing are listed as **Courses to start with** ([ADR 0018](../architectural-decision-record/0018-calmer-home-page-and-read-aloud-in-lessons-only.md)).

### 5.3 Lesson

- Takes roughly 5–10 minutes.
- Authored as MDX; may embed Scenes, Challenges, Preference Blocks and code blocks.
- Metadata (validated at build; build fails if invalid):
  - title, description, estimated minutes
  - Recommended Lessons (optional, advisory only, may be in another Course)
  - related Cheatsheets (optional)
  - **Last Verified**: date (required) and tool versions (where the Lesson contains commands or code)
  - whether it is a **Cloud Lesson**
- Required content (validated at build): at least one **Challenge**, **Key Points** (3–5 bullets), a caption on every code block, and for Cloud Lessons a **Cost Callout** first and **Clean-up Step** last.
- At least one **Terminal Lab** where the Lesson's Subject has `terminalLabs: required` (Technology and Development Fundamentals). In Leadership & Management, a **Scenario** Challenge takes its place ([ADR 0019](../architectural-decision-record/0019-scenario-challenges-and-terminal-labs-for-technical-subjects-only.md)).
- A Lesson with `hrCallout: true` must contain an **HR Callout**, placed at the Step where the topic arises.
- Code blocks have a copy button. Commands build on the shared **Sample App** where relevant.
- Each Lesson has **Notes** (see §9), opened from "Take notes" in the Back/Next bar as a movable window.
- A Lesson is shown as pages ([ADR 0017](../architectural-decision-record/0017-lessons-shown-as-pages-with-a-lesson-menu.md)): "About this Lesson", each Step, then a Practise page with the Challenges (one at a time) and the Lesson Quiz. A **Lesson menu** on the left lists the pages, "Helpful to read first" and the Course's Cheatsheets.

### 5.4 Steps and Scenes

- A Lesson's narrative is divided into Steps. Each Step sets a state of the Scene (camera, highlights, animation).
- Learners advance with **Next / Back** buttons and the left/right arrow keys (not scroll).
- The Scene spans the full width of its section, below the Lesson's title; the Step navigation, Step text and every other section follow below it. On Lesson pages the Back/Next bar and the footer are sticky at the bottom (and the header at the top on wide screens); they never cover the focused element. The Scene's size (large, medium or compact) follows the Learning Preference (§8) with a manual layout toggle.
- Scenes support orbit (rotate/zoom) by pointer and by keyboard/on-screen buttons, and clickable **Hotspots**.
- Scenes are primarily built in code from primitives; GLB models only where realism is needed, each ≤ ~2 MB.
- Scenes lazy-load when scrolled into view; at most one active WebGL canvas per page.
- If WebGL is unavailable, show a static image plus a text description of each Step.
- `prefers-reduced-motion` disables non-essential animation (Steps jump to their end state).

### 5.5 Challenges

- A small, scored hands-on task. Four reusable types, configured by authors rather than coded:
  - **Drag-to-place** (e.g. place Pods on Nodes)
  - **Connect** (e.g. join a Service to its Pods)
  - **Put-in-order** (e.g. sequence `git` commands)
  - **Scenario**: a short branching conversation. The Learner reads a situation, chooses what to say from 2–4 Options graded best, okay or poor, sees feedback straight away, and the conversation branches until it reaches a good, mixed or poor ending. Never a dead stop. At most 5 decisions deep; branches may rejoin ([ADR 0019](../architectural-decision-record/0019-scenario-challenges-and-terminal-labs-for-technical-subjects-only.md)).
- Available to every Learner. Earn points; do not affect Lesson completion or Quiz scores.
- Every type supports a non-dragging alternative (select then target), full keyboard operation and live-region announcements (§11). A Scenario keeps the conversation so far on screen as a transcript, and a choice is committed only with a Confirm button.

### 5.6 Preference Blocks

- Optional Lesson content tagged for one Learning Preference.
- Shown first/expanded for Learners with that preference; collapsed (e.g. "More for hands-on learners ▸") for everyone else — never hidden.

### 5.7 Questions and Question Pools

- Each Lesson has a Question Pool of **at least 8** Questions.
- A Question has a prompt, **3–4 Options**, exactly **one** correct Option, and an **Explanation**.
- Prompts and Options may contain inline code and short code blocks.
- Options may be flagged as pinned-last (for "All of the above" / "None of the above").

### 5.8 Cheatsheets

- Belong to a Course; each covers one theme. Never gated.
- Authored as MDX; built into:
  - an accessible web page at `/courses/<course>/cheatsheets/<slug>` (the conforming version), and
  - an **A4**, **max 2 pages**, **tagged** PDF with document outline and `en-GB` language, generated at build time.
- PDF is always light-themed, compact two-column, with a footer showing `learn.adrianeyre.co.uk`, licence and Last Verified.
- Diagrams use the same static images as Scene fallbacks, with alt text.
- **Last Verified** required.

### 5.9 Subjects

- A Subject is the top-level grouping of Courses; every Course belongs to exactly one.
- Each Subject has a title, summary and its own page at `/subjects/<subject>` listing its Courses and Topic Tags.
- A Subject appears on the site only once it has a released Course.
- Course URLs are flat (`/courses/<course>/…`) and never include the Subject ([ADR 0014](../architectural-decision-record/0014-flat-course-urls-independent-of-subject.md)).
- **v1**: Technology (`order: 1`), then **Development Fundamentals** (`order: 2`): the ideas behind well-built software, whatever the language or tools: design principles, testing, design patterns and architecture, then designing APIs, writing secure code and choosing the right data structures. Development Fundamentals is a Subject, not a Topic Tag within Technology, and was added as content only: a Subject file and its Courses.
- Then **Leadership & Management** (`order: 3`, `terminalLabs: optional`): people skills for managers and leads, starting with first-time managers. The platform stays Subject-agnostic: technical-only rules (Cloud Lesson, code-block captions, tool versions in Last Verified, required Terminal Labs) apply only when that content is present or the Subject asks for it. Its hands-on practice is the **Scenario** Challenge (§5.5).

### 5.10 Videos

- A Course or Lesson may have a narrated video on YouTube. Its id is `youtubeId` in the Course or Lesson file; a page without one shows nothing extra.
- The page shows a thumbnail from this site, a play button and a transcript. Nothing is asked of YouTube until the Learner presses play, and text beside the button says what happens then ([ADR 0026](../architectural-decision-record/0026-click-to-load-youtube-videos.md)).
- Videos are built from committed narration scripts, and approved by the site owner before they are uploaded ([ADR 0025](../architectural-decision-record/0025-videos-built-from-narration-scripts.md), [Videos](../videos.md)).
- A video never teaches anything its Lesson doesn't.

## 6. Quiz requirements

### 6.1 Randomisation (every Attempt)

- Draw a random subset of Questions from the relevant pool(s).
- Shuffle the order of Questions.
- Shuffle the order of Options within each Question so the correct Option is not in a predictable screen position. Pinned-last Options stay last.
- Unbiased shuffle (Fisher–Yates).

### 6.2 Sizes

- **Lesson Quiz**: 5 Questions from that Lesson's pool.
- **Course Quiz**: 15 Questions drawn evenly across all Lessons in the Course, at least one per Lesson where possible. Always available; the UI notes which Lessons are not yet completed.

### 6.3 Flow and feedback

- One Question at a time. On selecting an Option, immediately show right/wrong — by icon (✓/✗) and text ("Correct"/"Incorrect"), never colour alone — and the Explanation, then continue.
- No timer.
- Fully keyboard operable; results announced via a live region.
- End-of-Attempt summary: score, **Star Rating** (1–3 stars), best **Streak**, Badges earned, and options to retry or review.
- Questions, scoring and Pass Mark are identical for every Learning Preference.

### 6.4 Pass and completion

- **Pass Mark**: 70%.
- Passing a Lesson Quiz makes it a **Completed Lesson**.
- A **Completed Course** requires every Lesson completed and the Course Quiz passed.
- Unlimited retries; best score is kept.

## 7. Read Aloud

- Speaks in Piper neural voices, made on the device and downloaded the first time each is used ([ADR 0016](../architectural-decision-record/0016-read-aloud-speaks-in-piper-neural-voices.md)). Where that isn't possible it falls back to the browser's built-in speech synthesis (Web Speech API). If neither works, Read Aloud controls are not shown.
- A 🔊 button on, **in Lessons only** ([ADR 0018](../architectural-decision-record/0018-calmer-home-page-and-read-aloud-in-lessons-only.md)): every Step, Hotspot label, Lesson Quiz Question (read with its Options, "Option A: …"), Explanation, Cost Callout, Key Points, the Overview and clip captions. Course pages, Course and Lesson cards, the Course Quiz, Cheatsheets and the Learning Preference pages have none; a sample in Settings lets the Learner try a speed and voice.
- Code blocks are not read verbatim; they are announced as "Code example: <caption>". Inline code is read normally, marked up to minimise mispronunciation.
- A **"Read aloud"** button at the far right of the Lesson's Back/Next bar reads the Lesson page by page, moving on in sync; while anything is reading it becomes **"Stop reading"**. Auto-read (each Step read on arrival) is switched in Settings.
- Controls: play, pause, stop; speed (0.75×, 1×, 1.25×, 1.5×); a choice of six voices (British male, British female, American male, American female, Irish male, Irish female; British male by default), each a Piper voice; when falling back to the device's speech, each is matched to the closest voice the device has. Speed and voice persist.
- The sentence being spoken is highlighted (sentence-level, not word-level), meeting contrast requirements in both themes.
- Only one thing reads at a time; navigating to another Step or page stops reading.
- Never starts before a user interaction.

## 8. Learning Preferences

### 8.1 Principle

Learning Preference changes **emphasis and defaults only**. Every Learner always has access to every Scene, Challenge, Read Aloud control, Key Points, Notes and Preference Block. Assessment is identical for all. (See [ADR 0011](../architectural-decision-record/0011-learning-preference-changes-emphasis-only.md).)

### 8.2 Choosing

- On first visit, a skippable **welcome screen**: "How do you like to learn?" with four cards — 👀 **Visual**, 👂 **Listening**, 📝 **Reading & Writing**, 🖐 **Hands-on**. Multiple may be chosen. Skipping (or Escape) means **Balanced**.
- Each card has an expandable "What's this? ▸" explanation.
- A full **Learning Preferences page** at `/learning-preferences`, linked from the welcome screen, header/settings and footer.
- Site-wide; changeable at any time; stored in Progress.
- Cards are a proper checkbox group; fully keyboard operable; no automatic sound.

### 8.3 Explaining each preference

For each preference the welcome-screen explanation and the full page give:

1. **What it means** — one sentence.
2. **"This might be you if…"** — three everyday examples (e.g. Hands-on: "You'd rather assemble flat-pack furniture than read the instructions", "You learn a new app by clicking around", "You remember things you've done more than things you've read").
3. **"What changes on this site"** — the effects in §8.4.
4. **A small preview** — a static mini-mock-up of a real Lesson Step in that layout.

The page also carries a short, friendly note: research shows everyone learns best from a mix of approaches, so every Lesson includes all of them; the preference only changes what comes first — try a few and see what feels right.

Explanations are authored as MDX content.

### 8.4 Effects

| Preference           | Effects                                                                                                                                                                                        |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 👀 Visual            | Large Scene (about 72% of the window's height); Hotspots pulse once (not under reduced motion); key term per Step labelled in the Scene; Quiz Explanations show the related Scene snapshot     |
| 👂 Listening         | Auto-read on by default (each Step read on arrival, after first interaction; independently switchable off); Quiz Questions, Options and Explanations auto-read; "Read aloud" filled in the bar |
| 📝 Reading & Writing | Text-first layout with wider Step text and a compact, collapsible Scene; Key Points emphasised; "Take notes" filled in the bar (related Cheatsheets are always first in the Lesson menu)       |
| 🖐 Hands-on          | Challenge shown **before** the explanation ("try it, then learn why"); "Try it yourself" command blocks expanded by default; hands-on Preference Blocks expanded                               |
| Balanced             | Medium Scene, nothing emphasised                                                                                                                                                               |

**Multiple preferences**: all compatible effects combine. For the Scene's size, the first preference chosen wins; a layout toggle lets the Learner switch.

## 9. Fun, engagement and Progress

### 9.1 Fun

- Confetti on correct, shake on wrong — never flashing more than 3 times per second; disabled under reduced motion.
- Sound effects **off by default**, toggle persisted.
- Points for correct answers and completed Challenges; Streaks within an Attempt; Star Rating per Attempt.
- Points climb through named **Levels** (Newcomer to Legend). The Progress page shows the total, the Level, a meter
  and the points still needed for the next Level, the ladder of Levels, points from Quizzes vs Challenges and Terminal
  Labs, and points by Course. The Quiz results screen shows the total and progress to the next Level.
- Badges, e.g. "Course complete", "Perfect score": **Milestone Badges** for things done anywhere, and a **Course
  Badge** for each Completed Course. Each is a high-resolution 3D medal drawn in SVG (bronze, silver, gold or platinum
  rim, enamel face, emblem or monogram) that tilts towards the pointer (not under reduced motion). Every Badge is
  shown by default; ones not earned yet are greyscale and dulled, with how to earn them in text. A filter shows All,
  Earned or Not earned yet. Status is always given in text, never by colour alone.
- Playful visual style: bright accents, rounded shapes, light and dark themes. The theme choice is System (the default, following the device), Light or Dark, chosen in Settings. No vendor logos.

### 9.2 Progress

- Stored only in the browser (localStorage) under a versioned schema.
- Records: Completed Lessons, best Quiz scores, Challenge points, Badges, Notes, Learning Preference, layout choice, Read Aloud speed/voice/auto-read, sound and theme preferences.
- The Progress page gathers all the Learner's Notes into one document, under Course and Lesson headings in Course
  order, and **exports it as a PDF** with the browser's print window ("Save as PDF"), made on the device.
- "Reset progress" with confirmation (clears Notes too).
- **Save progress to a file** and **load progress from a file** (versioned JSON), so a Learner can keep a backup or carry on in another browser or device; loading asks for confirmation before replacing what is stored.
- Site works fully if storage is unavailable.

## 10. Courses

Courses 1–5, 21–22, 25, 30–31, 34–35, 37–38 and 41–43 belong to the **Technology** Subject, 6–7, 9–11, 23–24, 26–29, 32–33, 36, 39, 40 and 50–53 to **Development Fundamentals**, and 8, 12, 13–20 and 44–49 to **Leadership & Management**. Released in stages, in this order. A Course appears on the site only when complete. Platform features are all built with the first Course.

| #   | Course                               | Subject                  | Topic Tags                            | Recommended Courses                                   |
| --- | ------------------------------------ | ------------------------ | ------------------------------------- | ----------------------------------------------------- |
| 1   | Docker                               | Technology               | Containers, DevOps                    | —                                                     |
| 2   | Kubernetes Fundamentals              | Technology               | Containers, DevOps                    | Docker                                                |
| 3   | Kubernetes in the Cloud              | Technology               | Containers, DevOps, Cloud             | Kubernetes Fundamentals                               |
| 4   | Git                                  | Technology               | Version Control                       | —                                                     |
| 5   | Kafka                                | Technology               | Streaming                             | Docker, Event-Driven Architecture                     |
| 6   | SOLID Principles                     | Development Fundamentals | Software Design                       | Object-Oriented Programming                           |
| 7   | Event-Driven Architecture            | Development Fundamentals | Architecture                          | —                                                     |
| 8   | Becoming a Manager                   | Leadership & Management  | People Management, Communication      | —                                                     |
| 9   | Test-Driven Development              | Development Fundamentals | Testing                               | —                                                     |
| 10  | Design Patterns                      | Development Fundamentals | Software Design                       | SOLID Principles                                      |
| 11  | Domain-Driven Design                 | Development Fundamentals | Software Design, Architecture         | SOLID Principles                                      |
| 12  | Mentoring & Growing People           | Leadership & Management  | People Management, Career Development | Becoming a Manager                                    |
| 13  | Difficult Conversations              | Leadership & Management  | Communication                         | Becoming a Manager                                    |
| 14  | Managing Performance                 | Leadership & Management  | People Management                     | Becoming a Manager, Difficult Conversations           |
| 15  | Hiring & Onboarding                  | Leadership & Management  | People Management, Hiring             | Becoming a Manager                                    |
| 16  | Running Great Meetings               | Leadership & Management  | Communication, Teamwork               | —                                                     |
| 17  | Building High-Performing Teams       | Leadership & Management  | People Management, Teamwork           | Becoming a Manager                                    |
| 18  | Leading Through Change               | Leadership & Management  | People Management, Change             | Becoming a Manager, Difficult Conversations           |
| 19  | Influencing & Stakeholder Management | Leadership & Management  | Communication                         | Becoming a Manager                                    |
| 20  | Wellbeing & Resilience               | Leadership & Management  | People Management, Wellbeing          | Becoming a Manager                                    |
| 21  | The Command Line                     | Technology               | Command Line                          | —                                                     |
| 22  | Networking for Developers            | Technology               | Networking                            | The Command Line                                      |
| 23  | API Design                           | Development Fundamentals | APIs, Software Design                 | —                                                     |
| 24  | Secure Coding                        | Development Fundamentals | Security, APIs                        | API Design                                            |
| 25  | HTTP & curl                          | Technology               | APIs                                  | —                                                     |
| 26  | Data Structures & Algorithms         | Development Fundamentals | Algorithms                            | —                                                     |
| 27  | Databases & Data Modelling           | Development Fundamentals | Databases                             | —                                                     |
| 28  | Debugging & Troubleshooting          | Development Fundamentals | Debugging, Testing                    | —                                                     |
| 29  | Clean Code                           | Development Fundamentals | Code Quality, Software Design         | —                                                     |
| 30  | SQL & PostgreSQL                     | Technology               | Databases                             | Docker                                                |
| 31  | Terraform                            | Technology               | DevOps, Infrastructure as Code        | Docker                                                |
| 32  | Observability                        | Development Fundamentals | Observability                         | Debugging & Troubleshooting                           |
| 33  | Functional Programming Concepts      | Development Fundamentals | Software Design                       | Clean Code                                            |
| 34  | Redis & Caching                      | Technology               | Databases                             | Docker                                                |
| 35  | CI/CD with GitHub Actions            | Technology               | DevOps                                | Git, Docker                                           |
| 36  | Concurrency & Async                  | Development Fundamentals | Concurrency                           | —                                                     |
| 37  | Monitoring with Prometheus & Grafana | Technology               | DevOps, Observability                 | Observability, Kubernetes Fundamentals                |
| 38  | Helm & GitOps                        | Technology               | Containers, DevOps                    | Kubernetes Fundamentals, Git                          |
| 39  | Software Architecture Styles         | Development Fundamentals | Architecture                          | Domain-Driven Design                                  |
| 40  | Object-Oriented Programming          | Development Fundamentals | Software Design                       | Clean Code                                            |
| 41  | AWS CDK in TypeScript                | Technology               | Infrastructure as Code, Cloud, DevOps | Terraform                                             |
| 42  | Bash Scripting                       | Technology               | Command Line, Automation              | The Command Line                                      |
| 43  | Nginx & HTTPS                        | Technology               | Networking, DevOps                    | HTTP & curl, Docker                                   |
| 44  | Making Good Decisions                | Leadership & Management  | People Management, Decision Making    | Becoming a Manager                                    |
| 45  | Planning & Delivering Work           | Leadership & Management  | Teamwork, Delivery                    | Becoming a Manager                                    |
| 46  | Communicating Clearly                | Leadership & Management  | Communication                         | Becoming a Manager                                    |
| 47  | Setting Direction                    | Leadership & Management  | Strategy, Teamwork                    | Making Good Decisions, Building High-Performing Teams |
| 48  | Money & Metrics for Managers         | Leadership & Management  | Business, Decision Making             | Planning & Delivering Work                            |
| 49  | Leading Leaders                      | Leadership & Management  | People Management, Career Development | Becoming a Manager, Mentoring & Growing People        |
| 50  | How LLMs Work                        | Development Fundamentals | AI                                    | —                                                     |
| 51  | Building with LLMs                   | Development Fundamentals | AI, APIs                              | How LLMs Work                                         |
| 52  | Retrieval-Augmented Generation (RAG) | Development Fundamentals | AI                                    | Building with LLMs                                    |
| 53  | AI Agents & Tool Use                 | Development Fundamentals | AI, Architecture, Security            | Building with LLMs                                    |
| 54  | LangGraph                            | Technology               | AI, Architecture                      | AI Agents & Tool Use                                  |

Kafka recommends Event-Driven Architecture as well as Docker, now that both are released. Courses 9–11 are released after Event-Driven Architecture, in that order. Event-Driven Architecture gains Domain-Driven Design as a Recommended Course when Domain-Driven Design is released, so the Development Fundamentals Suggested Paths become SOLID Principles → Design Patterns and SOLID Principles → Domain-Driven Design → Event-Driven Architecture → Kafka. Courses 21–22 are released after Courses 13–20, in that order, and HTTP & curl (25) after Networking for Developers. SQL & PostgreSQL (30) is released after Databases & Data Modelling and recommends Docker, so the Technology Suggested Path gains Docker → SQL & PostgreSQL. SOLID Principles gains Clean Code as a Recommended Course when Clean Code is released, so the Development Fundamentals Suggested Paths become Clean Code → SOLID Principles → Design Patterns and Clean Code → SOLID Principles → Domain-Driven Design → Event-Driven Architecture → Kafka. Terraform (31) is released after HTTP & curl and recommends Docker, so the Technology Suggested Paths gain Docker → Terraform. AWS CDK in TypeScript (41) recommends Terraform, so that path becomes Docker → Terraform → AWS CDK in TypeScript; it is released as soon as it is complete. Redis & Caching (34) follows SQL & PostgreSQL and recommends Docker, so the Technology Suggested Paths gain Docker → Redis & Caching. CI/CD with GitHub Actions (35) recommends Git and Docker, so it extends the Suggested Paths from both. Monitoring with Prometheus & Grafana (37) recommends Kubernetes Fundamentals, extending Docker → Kubernetes Fundamentals, and Observability, a Development Fundamentals Course that teaches the principles first; that cross-Subject recommendation shows on the Course card. Helm & GitOps (38) recommends Kubernetes Fundamentals and Git, so it also extends Docker → Kubernetes Fundamentals; its three Cheatsheets were written first, and the Course was released once its Lessons were written too. Courses 34, 35, 37 and 38 are released in that order. Networking for Developers recommends The Command Line, so the Technology Suggested Paths gain The Command Line → Networking for Developers. Recommended Courses may cross Subjects and are always advice only. Ten more Development Fundamentals Courses follow, in this order: API Design (23), Secure Coding (24), Data Structures & Algorithms (26), Databases & Data Modelling (27), Debugging & Troubleshooting (28), Clean Code (29), Functional Programming Concepts (33), Concurrency & Async (36), then Software Architecture Styles (39) and Observability (32), each added to this table when it is planned. Functional Programming Concepts recommends Clean Code, so the Development Fundamentals Suggested Paths gain Clean Code → Functional Programming Concepts. Concurrency & Async recommends nothing and is released after Functional Programming Concepts. Observability recommends Debugging & Troubleshooting, so a Development Fundamentals Suggested Path is Debugging & Troubleshooting → Observability; it was written ahead of its place in that order, so it is released as soon as it is complete. Software Architecture Styles (39) was also written ahead of its place in that order, and is released as soon as it is complete rather than waiting for Concurrency & Async. It recommends Domain-Driven Design, so another Development Fundamentals Suggested Path is Clean Code → SOLID Principles → Domain-Driven Design → Software Architecture Styles. Secure Coding recommends API Design, so a third Development Fundamentals Suggested Path is API Design → Secure Coding. Object-Oriented Programming (40) was also written ahead of that order and is released as soon as it is complete. It recommends Clean Code, and SOLID Principles' Recommended Course changes from Clean Code to Object-Oriented Programming, so the Development Fundamentals Suggested Paths become Clean Code → Object-Oriented Programming → SOLID Principles → Design Patterns and Clean Code → Object-Oriented Programming → SOLID Principles → Domain-Driven Design → Event-Driven Architecture → Kafka (and → Software Architecture Styles). A Suggested Path is drawn within one Subject, so a cross-Subject recommendation shows on the Course card instead: "Good to learn Docker and Event-Driven Architecture first".

Courses 13–20 widen Leadership & Management. All but Running Great Meetings recommend Becoming a Manager, and Managing Performance and Leading Through Change also recommend Difficult Conversations, so the Subject page shows a Suggested Path from Becoming a Manager to each of them (through Difficult Conversations for those two). Running Great Meetings recommends nothing and shows as a Course to start with on its own. In Courses 13–20 the Learner has been team lead for about a year; each can be taken in any order, so no Lesson depends on another Course's storyline.

Courses 42–45 were planned together and are each released as soon as they are complete, in any order. Each takes its place in its Subject's learning-path `order` rather than going at the end. Bash Scripting (42) continues The Command Line and recommends it, so it comes straight after it (Technology order 2) and the Technology Suggested Path The Command Line → Networking for Developers gains a second branch, The Command Line → Bash Scripting. Nginx & HTTPS (43) recommends HTTP & curl and Docker, so it comes straight after Docker (Technology order 7) and extends the Suggested Paths from both. Making Good Decisions (44) comes straight after the two starter Courses (Leadership & Management order 3), and Planning & Delivering Work (45) after Building High-Performing Teams (order 9); both recommend Becoming a Manager, so each gains a Suggested Path from it. The Courses after each new one move down one place. Courses 44–45 keep the Courses 13–20 timeline: the Learner has been team lead for about a year, and no Lesson depends on another Course's storyline.

The learning paths were then tidied so each reads as a sensible sequence. In Technology, Kubernetes in the Cloud follows Kubernetes Fundamentals and Helm & GitOps (order 14), ahead of Monitoring with Prometheus & Grafana, Terraform and AWS CDK in TypeScript (15–17). In Development Fundamentals, Test-Driven Development comes straight after Clean Code and Debugging & Troubleshooting (order 3), so Object-Oriented Programming → SOLID Principles → Design Patterns (5, 7, 8) is no longer split by it; Data Structures & Algorithms and Functional Programming Concepts move to 4 and 6. Leadership & Management is unchanged.

Courses 46–49 were planned together in the same way, to round out Leadership & Management, and are each released as soon as they are complete, in any order. Each takes a sensible place in the Subject's learning-path `order`, and the Courses after it move down, so the Subject reads: Becoming a Manager, Running Great Meetings, **Communicating Clearly**, Making Good Decisions, Mentoring & Growing People, Difficult Conversations, Managing Performance, Hiring & Onboarding, Building High-Performing Teams, **Setting Direction**, Planning & Delivering Work, **Money & Metrics for Managers**, Influencing & Stakeholder Management, Leading Through Change, Wellbeing & Resilience and **Leading Leaders** (orders 1–16). Communicating Clearly (46) is everyday groundwork, so it comes straight after the two starter Courses (order 3); it recommends Becoming a Manager, so it gains the Suggested Path Becoming a Manager → Communicating Clearly. Setting Direction (47) comes after Building High-Performing Teams and before Planning & Delivering Work (order 10), since direction comes before plans; it recommends Making Good Decisions and Building High-Performing Teams, so it gains the Suggested Paths Making Good Decisions → Setting Direction and Building High-Performing Teams → Setting Direction. Money & Metrics for Managers (48) comes straight after Planning & Delivering Work (order 12) and recommends it, so it gains the Suggested Path Planning & Delivering Work → Money & Metrics for Managers. Leading Leaders (49) is the Subject's last step (order 16) and recommends Becoming a Manager and Mentoring & Growing People, so the Subject page's Suggested Path Becoming a Manager → Mentoring & Growing People gains Leading Leaders at its end (covering both Becoming a Manager → Leading Leaders and Mentoring & Growing People → Leading Leaders), and its card says "Good to learn Becoming a Manager and Mentoring & Growing People first". Courses 46–48 keep the Courses 13–20 timeline (the Learner has been team lead for about a year); Leading Leaders is set about two years in, when Martin opens a second café. No Lesson depends on another Course's storyline. They add two Topic Tags: **Strategy** (Setting Direction) and **Business** (Money & Metrics for Managers).

Courses 50–53 were planned together to add AI to Development Fundamentals: **How LLMs Work** (50), **Building with LLMs** (51), **Retrieval-Augmented Generation (RAG)** (52) and **AI Agents & Tool Use** (53). They build on the earlier Courses, so they go at the end of the Subject's learning-path `order` (17–20) and no existing Course moves. How LLMs Work recommends nothing; Building with LLMs recommends How LLMs Work; RAG and AI Agents & Tool Use both recommend Building with LLMs. So the Subject page gains two Suggested Paths: **How LLMs Work → Building with LLMs → Retrieval-Augmented Generation (RAG)** and **How LLMs Work → Building with LLMs → AI Agents & Tool Use**. Each is released as soon as it is complete, in any order. They add one Topic Tag, **AI**, used by all four. All four are vendor-neutral (vendors named only, never taught) and share one thread: the Learn Café adding an **"Ask the Café" assistant** to its ordering app, which answers menu and allergen questions and later takes orders. How LLMs Work decides whether the assistant is a good idea, Building with LLMs builds its first version, RAG grounds it in the café's own documents, and AI Agents & Tool Use lets it take actions. Each Course still stands on its own: its Practice Repository has a tag for each Lesson's start and end, and no Lesson depends on another Course's storyline. No earlier Course uses an assistant or chatbot in the café's app. Hands-on work uses a deterministic **Practice Model** in each Course's Practice Repository ([ADR 0023](../architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)), so no Lesson needs an account, an API key or payment, and none is a Cloud Lesson.

Course 54, **LangGraph**, follows AI Agents & Tool Use into Technology, because it teaches a named tool rather than ideas that apply to any ([ADR 0024](../architectural-decision-record/0024-langgraph-taught-with-the-practice-model.md)). It is last in Technology's learning-path `order` (18), after AWS CDK in TypeScript, and no existing Course moves. Its only Recommended Course is in Development Fundamentals, so the Technology page shows a Suggested Path that crosses Subjects: **How LLMs Work → Building with LLMs → AI Agents & Tool Use → LangGraph**. It carries on the "Ask the Café" thread by rebuilding the same agent in LangGraph, and uses the same Practice Model, so no Lesson needs an account, an API key or payment.

### 10.1 Shared content rules

- **Sample App**: one small Python 3 web service, containerised in Docker, deployed in both Kubernetes Courses, extended with an "order placed" event producer/consumer in Kafka, and given an `/api/` for HTTP & curl: café menu and order endpoints that use every common method and status code, redirects, a cookie session, cache headers with ETags, a CORS setting to break and fix, API-key, Basic and Bearer-token auth, and a deliberately flaky endpoint for retry practice. HTTP & curl starts only the café, without Kafka, with `docker compose -f compose.http.yaml up`. CI/CD with GitHub Actions adds a `pytest` suite, a lint step and a Dockerfile that builds in CI, and setup instructions for copying the Sample App into the Learner's own GitHub repository (`gh repo create` or GitHub's template repository feature) on a free account. Monitoring with Prometheus & Grafana adds structured JSON logs, a Prometheus `/metrics` endpoint and OpenTelemetry tracing across two services, a Docker Compose stack (OpenTelemetry Collector, Prometheus, Alertmanager, Loki, Tempo and Grafana) for Lessons 1–8 and 10, manifests for the same stack on a local `kind` cluster for Lesson 9, and a switch that injects slowness and errors. Helm & GitOps adds a starting point the Learner turns into a Helm chart, a finished reference chart, `dev` and `prod` values files, and a GitOps folder layout the Learner pushes to their own Git repository for Argo CD to sync to a local `kind` cluster.
- **Practice Repositories**: a Course that needs its own small codebase gets a **Practice Repository**, kept separate from the Sample App. The Learner builds it on their own computer with one script from the Learn repository, it uses the Learn Café, and it works on macOS, Linux and Windows. Its Terminal Labs show output from it, and CI runs its test script on every change.
  - **Git** (`learn-git-practice`, built by `src/practice/git-practice/setup.sh`): the café menu, with a history ready for merging, rebasing, conflicts and bisect.
  - **SOLID Principles** (`learn-solid-practice`, built by `src/practice/solid-practice/setup.sh`): a Python 3 café ordering system that starts tangled, with a `pytest` suite and a tag for each Lesson's starting point, so Lessons can be taken in any order.
  - **Event-Driven Architecture** (`learn-eda-practice`, built by `src/practice/eda-practice/setup.sh`): a Python 3 café (till, kitchen, screen, stock and loyalty) wired together by a tiny in-process event bus, with a `pytest` suite and one tag per Lesson. The last Lesson adds a Docker Compose file that runs the same events through Kafka.
  - **Test-Driven Development** (`learn-tdd-practice`, built by `src/practice/tdd-practice/setup.sh`): a nearly empty Python 3 project in which the Learner test-drives the café's loyalty card (stamps, free-drink rewards and expiry), with a tag for each Lesson's starting point (and its red and green steps), so a Learner who skips ahead still has working code.
  - **Design Patterns** (`learn-patterns-practice`, built by `src/practice/patterns-practice/setup.sh`): a Python 3 café drinks and order flow (add-ons, discounts, "order ready" screens, a third-party card reader, the till's undo button and the order lifecycle), with a `pytest` suite and a tag for each Lesson's starting point.
  - **Domain-Driven Design** (`learn-ddd-practice`, built by `src/practice/ddd-practice/setup.sh`): a Python 3 café that starts as one tangled till and is split into Ordering, Loyalty and Supplies bounded contexts, plus a clunky "legacy supplier" module (SupplyCo's TradeLink client), with a `pytest` suite and a tag for each Lesson's start and end.
  - **The Command Line** (`learn-cli-practice`, built by `src/practice/cli-practice/setup.sh`): a Learn Café folder of plain files (menus, daily order CSVs, till logs, a broken backup script and a few files with the wrong permissions) to explore, search, fix and automate. It is not a Git repository: running the script again with `--force` puts every file back, which is each Lesson's starting point.
  - **Bash Scripting** (`learn-bash-practice`, built by `src/practice/bash-practice/setup.sh`): the Learn Café's scripts folder: the till's CSV export for each day of one week, the stockroom levels and the menus, and the scripts the Lessons build from the evening's hand-typed commands (a daily sales report, a price lookup, a stock check, a weekly summary, a front end with `getopts` options, a menu backup that starts unsafe, bats tests and a nightly cron job with a log and a lock). Bash 5 and Git 2.28+; shellcheck and bats-core are pinned and installed by the repository's own `tools/install.sh`. A tag for each Lesson's start and end, and `setup.sh --force --lesson N` makes a fresh copy at Lesson N's starting point.
  - **Networking for Developers** (`learn-networking-practice`, built by `src/practice/networking-practice/setup.sh`): a Docker Compose Learn Café (an nginx reverse proxy in front of two `menu` instances and an `orders` service, a `stock` room on an internal network with no published port, its own CoreDNS server for `learn-cafe.test` names, a certificate signed by the café's own self-signed CA, a toolbox container with the debugging tools and a deliberately broken route), with a tag for each Lesson's starting point. `setup.sh --force --lesson N` makes a fresh copy at Lesson N's starting point and starts the café.
  - **API Design** (`learn-api-practice`, built by `src/practice/api-practice/setup.sh`): a Python 3 Learn Café ordering API (menu, orders and customers) built with FastAPI ([ADR 0020](../architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)), served on the Learner's own computer with `python -m cafe serve`, with a `pytest` suite and a tag for each Lesson's start and end.
  - **Software Architecture Styles** (`learn-architecture-practice`, built by `src/practice/architecture-practice/setup.sh`): one Python 3 Learn Café ordering app, served over HTTP with the standard library's `http.server`, that evolves across the Lessons: tangled, then layered, then a modular monolith (Ordering, Loyalty and Supplies) whose boundaries `import-linter` checks, then Loyalty split out into a service behind a small router, and finally a new Stock service taking over one route with a strangler fig. Its services are plain Python processes started by `python -m cafe up`, with no Docker. It has a `pytest` suite, a `docs/adr/` folder for Architecture Decision Records and a tag for each Lesson's start and end.
  - **Secure Coding** (`learn-secure-practice`, built by `src/practice/secure-practice/setup.sh`): a copy of the API Design café API with one deliberate weakness planted for each Lesson, and a tag for each Lesson's vulnerable start and fixed end. The server only ever listens on the Learner's own computer (`127.0.0.1`) and refuses any other address.
  - **Terraform** (`learn-terraform-practice`, built by `src/practice/terraform-practice/setup.sh`): the Learn Café's containers, network and volume (an nginx menu page, a Redis orders store and later a specials page and a hand-made till) written in Terraform with the **Docker provider**, so every `apply` runs on the Learner's own computer at no cost. It has a tag for each Lesson's start and end, a PostgreSQL state database for remote state and locking, `dev` and `prod` folders, a GitHub Actions workflow, and a separate `aws/` folder for the one Cloud Lesson. `setup.sh --force --lesson N` makes a fresh copy at Lesson N's starting point.
  - **AWS CDK in TypeScript** (`learn-cdk-practice`, built by `src/practice/cdk-practice/setup.sh`): a TypeScript CDK app for the Learn Café on AWS (an S3 bucket for the menu page, an orders API of API Gateway, TypeScript Lambda functions and a DynamoDB table, an "order placed" queue and a reusable café-service construct), with a Jest suite of template assertions and snapshots, cdk-nag checks, `dev` and `prod` Stages, a GitHub Actions workflow and a tag for each Lesson's start and end. Node.js, with `aws-cdk-lib`, `constructs`, the `aws-cdk` CLI, `typescript`, `esbuild`, `jest` and `cdk-nag` pinned ([ADR 0022](../architectural-decision-record/0022-aws-cdk-taught-synth-first-in-typescript.md)). Every Lesson but the two Cloud Lessons needs no AWS account. `setup.sh --force --lesson N` makes a fresh copy at Lesson N's starting point.
  - **Data Structures & Algorithms** (`learn-dsa-practice`, built by `src/practice/dsa-practice/setup.sh`): the Learn Café's everyday problems in plain Python 3 (the order queue, menu lookup, a loyalty leaderboard and a delivery-route graph), using only the standard library plus `pytest`. Each Lesson builds a small structure by hand in `cafe/handmade/`, then swaps in Python's built-in and compares the two with `python -m timeit`, with sample data made from fixed random seeds so the faster one is the same on every computer, and a tag for each Lesson's start and end.
  - **Databases & Data Modelling** (`learn-db-practice`, built by `src/practice/db-practice/setup.sh`): a Python 3 Learn Café database in SQLite through Python's built-in `sqlite3` module (customers, menu items, orders and order lines), using only the standard library plus `pytest`. Learners write raw SQL, not an ORM; migrations are numbered `.sql` files run by a tiny runner. A tag for each Lesson's starting point.
  - **Debugging & Troubleshooting** (`learn-debug-practice`, built by `src/practice/debug-practice/setup.sh`): a small Python 3 Learn Café codebase (till, receipts, loyalty and stock) with one planted bug per Lesson and a tag for each Lesson's buggy start and fixed end, plus a tagged history of about 30 commits with one bad commit hidden in it for `git bisect run`. Standard library plus `pytest` only.
  - **Object-Oriented Programming** (`learn-oop-practice`, built by `src/practice/oop-practice/setup.sh`): a Python 3 Learn Café till that starts working but procedural (dictionaries for menu items and orders, loose functions passing them around) and is turned into objects Lesson by Lesson (`MenuItem` and `Order` classes, guarded invariants, `Drink` and `Food` subclasses, polymorphic pricing, a `PaymentMethod` abstract base class and a `Sellable` Protocol, composed drink options and frozen dataclasses), with its `pytest` suite passing throughout and a tag for each Lesson's start and end. Standard library only, plus pinned `pytest` and `mypy`; `mypy` checks the Protocol from Lesson 7.
  - **Clean Code** (`learn-clean-practice`, built by `src/practice/clean-practice/setup.sh`): a Python 3 Learn Café receipts and loyalty module that works and passes its tests but is hard to read, made more readable Lesson by Lesson with the tests green throughout, and a tag for each Lesson's start and end. `ruff` and `mypy` are pinned developer tools, like `pytest`.
  - **SQL & PostgreSQL** (`learn-sql-practice`, built by `src/practice/sql-practice/setup.sh`): a Docker Compose file that runs PostgreSQL seeded with a Learn Café database (customers, menu items with JSONB details, orders, order lines, stock and suppliers), with enough rows to make indexes matter, and a reset script that puts the database back to any Lesson's starting point with one command.
  - **Observability** (`learn-observability-practice`, built by `src/practice/observability-practice/setup.sh`): two Python 3 Learn Café services, **Orders** and **Kitchen**, each a standard-library `http.server` on the Learner's own computer (`127.0.0.1`), started together with `python -m cafe up`, and a load script whose orders take a slow path (oat milk) and a failing path (a muffin the kitchen can't find). Logs use Python's `logging`; metrics and traces use the OpenTelemetry Python API and SDK ([ADR 0020](../architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)), whose console exporters write JSON into a `telemetry/` folder, with no Grafana, Prometheus or Jaeger to install. `python -m cafe trace <trace-id>` draws a trace as a text waterfall, with a tag for each Lesson's start and end.
  - **Functional Programming Concepts** (`learn-fp-practice`, built by `src/practice/fp-practice/setup.sh`): the Learn Café's daily sales report in imperative Python 3, full of mutation and hidden I/O, reshaped Lesson by Lesson into a pure functional core with a thin I/O shell, with a tag for each Lesson's starting point. Standard library plus `pytest` and `hypothesis` (pinned developer tools).
  - **Redis & Caching** (`learn-redis-practice`, built by `src/practice/redis-practice/setup.sh`): a Docker Compose file that runs Redis next to a deliberately slow Python 3 Learn Café menu service, so Learners can measure the slowness, add caching, and see expiry, eviction and invalidation happen. One command puts the café back to any Lesson's starting point.
  - **Concurrency & Async** (`learn-concurrency-practice`, built by `src/practice/concurrency-practice/setup.sh`): a Python 3 Learn Café kitchen simulation (orders are tasks, baristas are workers and a stock counter is shared, with slow I/O simulated by `sleep`), with race conditions forced on purpose so Terminal Lab output is the same every run, and a tag for each Lesson's starting point. Standard library plus `pytest` only.
  - **The Practice Model** (in all four AI Courses' Practice Repositories): a small, scripted stand-in for a Large Language Model in plain Python, the `practice_model` package ([ADR 0023](../architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)). It has its own tiny tokeniser, a base model that predicts the next token from counts over a café text corpus (with next-token probabilities, seeded sampling with `temperature` and `top_p`, and a fixed context window), fixed embeddings for café words, and an assistant with authored responses for every prompt the Lessons use and an explained fallback for any other. Its chat calls take and return messages, structured output, tool calls and streamed chunks in the shape real chat APIs use. It is free, offline and gives the same output on every run, so Terminal Labs are faithful. Setting `PRACTICE_MODEL_URL` points the same chat calls at any OpenAI-compatible endpoint (such as a local Ollama server); that is optional, may cost money and gives different answers from the Labs. It is built once in `learn-llm-practice` and copied unchanged into the other three, and CI checks that every prompt a Terminal Lab sends has an authored response.
  - **How LLMs Work** (`learn-llm-practice`, built by `src/practice/llm-practice/setup.sh`): where the Practice Model is first built, with a small `cafe` command-line tool that shows it working: `python -m cafe ask` (the "Ask the Café" assistant), `tokens`, `next`, `generate`, `context`, `embed`, `similar`, `train`, `models` and `cost`. Standard library plus `pytest` only. A tag for each Lesson's start and end, and `setup.sh --force --lesson N` makes a fresh copy at Lesson N's starting point.
  - **Building with LLMs** (`learn-llmapp-practice`, built by `src/practice/llmapp-practice/setup.sh`): "Ask the Café", the Learn Café's ordering assistant in plain Python 3, which answers menu questions and turns a customer's message into an order, made dependable Lesson by Lesson (a clear prompt, a system prompt and few-shot examples, a JSON Schema and validation with one repair, a `menu_price` tool, streaming, retries with backoff and jitter, prompt and response caching, and evals), with a tag for each Lesson's start and end. It talks to the **Practice Model** (`practice_model/`, copied from `learn-llm-practice`, [ADR 0023](../architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)): a deterministic stand-in for a model with an OpenAI-compatible request and response shape, which replays authored responses, counts tokens, simulates prompt caching, streaming delays and faults (`PRACTICE_MODEL_FAULTS`), and works offline. Setting `LEARN_MODEL_URL` sends the same calls to a real OpenAI-compatible endpoint instead, which is optional and never needed. Standard library only, plus pinned `pytest`; no provider's library is installed.
  - **Retrieval-Augmented Generation (RAG)** (`learn-rag-practice`, built by `src/practice/rag-practice/setup.sh`): **Ask the Café**, a Python 3 assistant that answers menu and allergen questions from the Learn Café's own documents (the menu, the allergen sheet, the FAQ and staff-only supplier notes), with the **Practice Model** ([ADR 0023](../architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)) for tokens, embeddings, re-ranking and chat. The Learner builds the vector index by hand in `index.json`: no vector database. It starts naive and gets one fix a Lesson, with `python -m cafe ingest`, `search`, `prompt`, `ask` and `evals`, a tag for each Lesson's start and end, and `setup.sh --force --lesson N` for a fresh copy at Lesson N's starting point. Standard library plus `pytest` only; `test.sh` replays every Terminal Lab against it.
  - **AI Agents & Tool Use** (`learn-agents-practice`, built by `src/practice/agents-practice/setup.sh`): a Python 3 café agent that talks to a copy of the Practice Model and to a small café MCP server (orders, stock, table bookings and refunds that always need a person's approval), with a tag for each Lesson's start and end. Standard library plus `pytest` and the official MCP Python SDK ([ADR 0020](../architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)).
  - **LangGraph** (`learn-langgraph-practice`, built by `src/practice/langgraph-practice/setup.sh`): the "Ask the Café" agent rebuilt in LangGraph, in Python 3, with a chat-model adapter for an unchanged copy of the Practice Model, conversations saved in SQLite, and refunds that always need a person's approval, with a tag for each Lesson's start and end. Uses LangGraph, its SQLite checkpointer, LangChain and `pytest`, plus the LangGraph CLI from a requirements file of its own for Lessons 15 and 16 ([ADR 0020](../architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md), [ADR 0024](../architectural-decision-record/0024-langgraph-taught-with-the-practice-model.md)). CI replays every Terminal Lab with no AI keys and no network.
- **Developer tools in Practice Repositories**: pinned developer tools (`pytest`, `ruff`, `mypy`, `hypothesis`, `pip-audit`, and shellcheck and bats-core for Bash) are allowed in any Practice Repository; a third-party library is allowed only when it is what the Course teaches ([ADR 0020](../architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)), such as the official MCP Python SDK in AI Agents & Tool Use or LangGraph in LangGraph. The other AI Courses use the standard-library Practice Model and no model SDK ([ADR 0023](../architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)). AWS CDK in TypeScript's Practice Repository is the one Node.js exception ([ADR 0022](../architectural-decision-record/0022-aws-cdk-taught-synth-first-in-typescript.md)).
- Every Lesson and Cheatsheet shows "Last verified: <date> against <tool versions>" (date only where there are no commands or code; Leadership & Management content is reviewed yearly).
- **Leadership & Management content**:
  - Written for first-time managers and tech leads in their first 6–12 months; people leading without a title are a secondary audience.
  - Uses one recurring, varied **Learn Café team** (about 5 people, defined once in [`docs/learn-cafe-team.md`](../learn-cafe-team.md)). The Learner has just been promoted to lead the team of baristas and the developer building the café's ordering app.
  - Teaches open, widely used models (such as SBI, GROW, the Eisenhower matrix and RACI), named and cited. Proprietary or trademarked systems are mentioned only briefly, with a further-reading link, never reproduced.
  - Jurisdiction-neutral on employment matters, with an **HR Callout** where a topic touches policy or law.
  - Question Pools are about two-thirds situational judgement ("what's the best next step?"), with Explanations saying why the other Options are weaker.
  - Reflection prompts go in Reading & Writing Preference Blocks, for the Learner to answer in Notes.
  - Scenes only where there is a structure to show; most Lessons have none.
- Vendors referred to by name only; the footer's Licences and trademarks document (also at `/licences/`) carries a trademark notice.
- Plain English; aim for roughly a reading age of 12 (authoring guidance, not a build check).

### 10.2 Docker

1. Why Containers?
2. Images & Layers
3. Writing a Dockerfile
4. Running Containers
5. Volumes & Bind Mounts
6. Container Networking
7. Docker Compose
8. Registries & Tags
9. Multi-stage Builds & Image Size
10. Container Security Basics

Cheatsheets: **Docker CLI Essentials**, **Dockerfile Reference**, **Docker Compose**.

### 10.3 Kubernetes Fundamentals

1. Containers in 5 Minutes (recap; recommends the Docker Course)
2. What is Kubernetes?
3. Cluster Anatomy (control plane, Nodes)
4. Pods
5. Deployments & ReplicaSets
6. Services & Networking
7. ConfigMaps & Secrets
8. Storage (Volumes, PVCs)
9. Ingress
10. Scaling & Self-healing

Cheatsheets: **kubectl Essentials**, **Core Objects**, **Troubleshooting**.

### 10.4 Kubernetes in the Cloud

1. Managed Kubernetes Explained
2. Container Registries
3. Deploying to GKE (GCP)
4. Deploying to EKS (AWS)
5. Deploying to AKS (Azure)
6. Cloud Load Balancers & Ingress
7. Cloud Identity & Access
8. Comparing GKE, EKS & AKS

Cheatsheets: **GKE vs EKS vs AKS**, **GKE**, **EKS**, **AKS**.

Cloud Lessons use provider CLIs (`gcloud`, `eksctl`/`aws`, `az`); Terraform is taught in its own Course (§10.32), which these Lessons point to as a next step. Every Cloud Lesson has a Cost Callout and Clean-up Step.

### 10.5 Git

1. What is Version Control?
2. Commits & the Three Areas (working tree, staging area, repository)
3. Branches
4. Merging
5. Rebasing
6. Resolving Conflicts
7. Remotes: Push, Pull & Fetch
8. Undoing Things (restore, reset, revert)
9. History & Investigation (log, diff, blame, bisect)
10. Pull Requests & Collaboration Workflows (general workflow, GitHub as the example)

Cheatsheets: **Git Everyday Commands**, **Branching & Merging**, **Undoing Things**.

### 10.6 Kafka

1. Event Streaming Explained
2. Topics, Partitions & Offsets
3. Brokers & Clusters (KRaft)
4. Producers
5. Consumers & Consumer Groups
6. Replication & Fault Tolerance
7. Delivery Guarantees (at-most / at-least / exactly-once)
8. Schemas & Serialisation
9. Kafka Connect
10. Stream Processing (Kafka Streams overview)
11. Managed Kafka in the Cloud (Confluent Cloud, Amazon MSK, Azure Event Hubs, Google Managed Kafka — concepts and comparison only)

Hands-on runs locally with Docker Compose (KRaft, no ZooKeeper); no Cloud Lessons.

Cheatsheets: **Kafka CLI Essentials**, **Producer & Consumer Settings**, **Kafka Concepts at a Glance**.

### 10.7 SOLID Principles

Subject: Development Fundamentals. Topic Tag: Software Design. Recommended Courses: Object-Oriented Programming (§10.41), which replaced Clean Code when Object-Oriented Programming was released, so the Suggested Path is Clean Code → Object-Oriented Programming → SOLID Principles.

1. Why Design Principles Matter
2. Single Responsibility
3. Open/Closed
4. Liskov Substitution
5. Interface Segregation
6. Dependency Inversion
7. Refactoring with SOLID
8. When Not to Use SOLID

Cheatsheets: **SOLID at a Glance**, **Code Smells & the Principle That Fixes Them**.

Hands-on: Python 3 (standard library and `pytest`) in the SOLID Practice Repository, a Learn Café ordering system (menu, orders, pricing, receipts, payment and kitchen devices) that starts tangled. Each Lesson refactors it one principle at a time with the tests passing, and its Terminal Labs run `python`, `pytest` and `git` against it. No Cloud Lessons.

### 10.8 Event-Driven Architecture

Subject: Development Fundamentals. Topic Tag: Architecture. No Recommended Courses.

1. Event-Driven Architecture Explained
2. Events, Commands & Messages
3. Publish/Subscribe vs Queues
4. Event Notification vs Event-Carried State Transfer
5. Choreography vs Orchestration (Sagas)
6. Event Sourcing
7. CQRS
8. Idempotency, Ordering & Delivery
9. Event Schemas & Versioning
10. Observing & Debugging Event-Driven Systems
11. EDA on a Real Broker

Cheatsheets: **EDA Patterns at a Glance**, **Choreography vs Orchestration**, **Reliability Checklist**.

Hands-on: broker-agnostic. Python 3 café services talk through a small in-process event bus in the EDA Practice Repository, and Terminal Labs run `python`, `pytest` and `git` against it. Only the last Lesson, EDA on a Real Broker, runs Kafka in Docker Compose. No Cloud Lessons.

### 10.9 Becoming a Manager

Subject: Leadership & Management. Topic Tags: People Management, Communication. No Recommended Courses.

1. From Doer to Manager
2. Your First 90 Days
3. Great 1:1s
4. Giving Feedback
5. Asking For and Receiving Feedback
6. Delegating Well
7. Setting Clear Goals and Expectations
8. Prioritising and Saying No
9. Coaching Conversations
10. Handling Conflict in the Team

Cheatsheets: **1:1 and Feedback Toolkit**, **Delegation and Prioritisation**, **First 90 Days Checklist**.

Hands-on: one Scenario Challenge per Lesson with the Learn Café team, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Scenes in Lessons 1 (doer to multiplier), 6 (the delegation ladder) and 8 (the Eisenhower matrix) only. Lesson 10 has an HR Callout.

Mentoring & Growing People ([§10.13](#1013-mentoring--growing-people)) is the second Course in this Subject. The later Courses are all planned: [Difficult Conversations](#1014-difficult-conversations) (§10.14; feedback basics live here, in Becoming a Manager), [Managing Performance](#1015-managing-performance) (§10.15; reviews and underperformance, while people development lives in Mentoring & Growing People), [Hiring & Onboarding](#1016-hiring--onboarding) (§10.16), [Running Great Meetings](#1017-running-great-meetings) (§10.17), [Building High-Performing Teams](#1018-building-high-performing-teams) (§10.18), [Leading Through Change](#1019-leading-through-change) (§10.19), [Influencing & Stakeholder Management](#1020-influencing--stakeholder-management) (§10.20) and [Wellbeing & Resilience](#1021-wellbeing--resilience) (§10.21).

### 10.10 Test-Driven Development

Subject: Development Fundamentals. Topic Tag: Testing. No Recommended Courses.

1. Why Test First?
2. Red, Green, Refactor
3. Your First Failing Test
4. Small Steps & Triangulation
5. Naming Tests & Arrange-Act-Assert
6. Test Doubles: Stubs, Mocks & Fakes
7. Testing at the Edges: Time, Randomness & Files
8. Test-Driving a Bug Fix
9. Outside-In TDD
10. When TDD Is Hard (and What to Do)

Cheatsheets: **The TDD Cycle at a Glance**, **Test Doubles Compared**.

Hands-on: Python 3 (standard library and `pytest`) in the TDD Practice Repository, a nearly empty project in which the Learner test-drives the Learn Café's loyalty card (stamps, free-drink rewards and expiry). Each Lesson's starting point is tagged, so a Learner who skips ahead still has working code. Test doubles use `unittest.mock` from the standard library, not `pytest-mock`. Terminal Labs run `python`, `pytest` and `git` against `learn-tdd-practice`. No Cloud Lessons.

### 10.11 Design Patterns

Subject: Development Fundamentals. Topic Tag: Software Design. Recommended Courses: SOLID Principles.

1. What Patterns Are (and Aren't)
2. Strategy
3. Observer
4. Decorator
5. Adapter
6. Factory
7. Command
8. State
9. Patterns the Pythonic Way
10. Choosing a Pattern & Avoiding Pattern Overload

Cheatsheets: **Patterns at a Glance**, **Which Pattern When?**.

Hands-on: a Python 3 Learn Café drinks and order flow in the Design Patterns Practice Repository: Decorator for add-ons (oat milk, extra shot), Strategy for discounts, Observer for "order ready" screens, Adapter for a third-party card reader, Command for the till's undo button and State for the order lifecycle. Terminal Labs run `python`, `pytest` and `git` against `learn-patterns-practice`. No Cloud Lessons.

### 10.12 Domain-Driven Design

Subject: Development Fundamentals. Topic Tags: Software Design, Architecture. Recommended Courses: SOLID Principles.

1. What DDD Is For
2. Ubiquitous Language
3. Bounded Contexts & Context Maps
4. Entities & Value Objects
5. Aggregates & Invariants
6. Repositories & Domain Services
7. Domain Events
8. Hexagonal Architecture (Ports & Adapters)
9. Anti-Corruption Layers
10. When DDD Is Overkill

Cheatsheets: **DDD Building Blocks**, **Context Map Patterns**.

Hands-on: a Python 3 Learn Café split into **Ordering**, **Loyalty** and **Supplies** bounded contexts in the DDD Practice Repository, plus a clunky "legacy supplier" module for the Anti-Corruption Layers Lesson. Strategic Lessons are still code-backed (Terminal Labs stay required, [ADR 0019](../architectural-decision-record/0019-scenario-challenges-and-terminal-labs-for-technical-subjects-only.md)): renames to the Ubiquitous Language shown with `git diff`, and "where does this belong?" checks with `pytest`. Terminal Labs run `python`, `pytest` and `git` against `learn-ddd-practice`. No Cloud Lessons.

Hexagonal architecture is a Lesson in this Course, and test doubles a Lesson in Test-Driven Development; there is no separate Refactoring Course: structural refactoring stays in SOLID Principles, while Clean Code (a later Course) covers readability at the line and function level. API Design, Secure Coding, Data Structures & Algorithms and Observability are planned in [§10.24](#1024-api-design), [§10.25](#1025-secure-coding), [§10.27](#1027-data-structures--algorithms) and [§10.33](#1033-observability).

### 10.13 Mentoring & Growing People

Subject: Leadership & Management. Topic Tags: People Management, Career Development. Recommended Courses: Becoming a Manager, so it has a Suggested Path of Becoming a Manager → Mentoring & Growing People.

It goes past the 1:1 and coaching basics taught in Becoming a Manager (Lessons 3 and 9) into mentoring, career conversations, growth plans, stretch work and sponsorship, building on SBI and GROW rather than teaching them again.

1. Mentor, Coach or Sponsor?
2. Starting a Mentoring Relationship
3. Listening and Asking Great Questions
4. Career Conversations
5. Building a Growth Plan
6. 1:1s That Grow People
7. Stretch Assignments
8. Sponsoring and Fairness
9. Being a Great Mentee
10. Growing a Mentoring Culture

Cheatsheets: **Mentor, Coach or Sponsor? at a Glance**, **Career Conversation Question Bank**, **Growth Plan Template (70-20-10)**.

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team (no new cast), plus `place`, `connect` or `order` Challenges where they fit. The Learner is mostly the mentor, and is mentored by Martin in Lesson 9. No Terminal Labs, no code, no Cloud Lessons. Scenes in Lessons 1 (the telling-to-asking spectrum), 3 (levels of listening) and 5 (70-20-10) only. Lessons 2 (the limits of confidentiality) and 8 (fairness and protected characteristics) have an HR Callout.

### 10.14 Difficult Conversations

Subject: Leadership & Management. Topic Tags: Communication. Recommended Courses: Becoming a Manager.

The hard, emotional conversations Becoming a Manager doesn't reach. It uses SBI feedback (Becoming a Manager, Lesson 4) and the conflict basics (Lesson 10) without teaching them again.

1. **Why Conversations Get Difficult**: every hard conversation is really three at once, about what happened, about feelings and about identity. Model: the three conversations (Stone, Patton & Heen, _Difficult Conversations_, 1999). Scenario: **Rosa**.
2. **Preparing for a Hard Conversation**: separate what you saw from the story you've told yourself, know your purpose and your own part before you start. Model: the ladder of inference (Argyris; Senge, _The Fifth Discipline_, 1990). Scenario: **Kwame**.
3. **Opening Well**: the first minute: name the issue in one plain sentence, say why it matters and invite their view. Model: starting from "the third story" (Stone, Patton & Heen, 1999). Scenario: **Tomasz**.
4. **When Emotions Run High**: notice strong feelings, name them, slow down and come back to the issue when you're both ready. Model: affect labelling, "name it to tame it" (Lieberman et al., _Psychological Science_, 2007). Scenario: **Alex**, Martin.
5. **Handling Pushback and Defensiveness**: stay curious when someone pushes back, step to their side and return to the purpose. Model: "go to the balcony" and "step to their side" (Ury, _Getting Past No_, 1991). Scenario: **Rosa**, Mei.
6. **Delivering Bad News**: prepare, find out what they know, give a warning shot, say it plainly, then deal with feelings before plans. Model: SPIKES (Baile, Buckman et al., _The Oncologist_, 2000), adapted for work. Scenario: **Tomasz**, Martin.
7. **Talking About Behaviour That Keeps Happening**: what to do when feedback has already been given and the behaviour carries on: moving from the single event to the pattern, then to the relationship. This goes past first-time SBI feedback (Becoming a Manager, Lesson 4). Model: content, pattern, relationship (Patterson, Grenny et al., _Crucial Accountability_, 2013; mentioned briefly with further reading). Scenario: **Alex**.
8. **When Someone Shares Something Personal**: listen without fixing, be honest about what you can keep private, and point them to support. Model: SOLER attentive listening (Egan, _The Skilled Helper_, 1975). Scenario: **Mei**.
9. **Saying Sorry and Repairing Trust**: own your mistake with a real apology and rebuild trust through what you do next. Model: the six parts of an effective apology (Lewicki, Polin & Lount, _Negotiation and Conflict Management Research_, 2016). Scenario: **Kwame**, Martin.
10. **Following Up After a Hard Conversation**: agree what happens next, check in when you said you would and notice progress out loud. Model: if–then plans (implementation intentions, Gollwitzer, _American Psychologist_, 1999). Scenario: **Tomasz**, Rosa.

Cheatsheets: **Conversation Prep Planner**, **Phrases for Tough Moments**, **The Three Conversations at a Glance**.

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Scenes in Lessons 1 (the three conversations), 2 (the ladder of inference) and 6 (SPIKES) only. Lessons 7 (a pattern that could become a formal process) and 8 (personal circumstances, leave and confidentiality) have an HR Callout.

### 10.15 Managing Performance

Subject: Leadership & Management. Topic Tags: People Management. Recommended Courses: Becoming a Manager, Difficult Conversations, so its Suggested Path is Becoming a Manager → Difficult Conversations → Managing Performance.

Reviews and underperformance; people development lives in Mentoring & Growing People. It builds on goals and feedback (Becoming a Manager, Lessons 4 and 7) and on Difficult Conversations without teaching them again.

1. **What Good Performance Looks Like**: performance needs ability, motivation and opportunity, and your job is to make all three clear and possible. Model: AMO (Appelbaum, Bailey, Berg & Kalleberg, _Manufacturing Advantage_, 2000). Scenario: **Kwame**.
2. **Spotting a Dip Early**: compare someone with their own normal, notice trends rather than one-offs, and check the work environment before the person. Model: the Behavior Engineering Model (Gilbert, _Human Competence_, 1978). Scenario: **Tomasz**.
3. **Can't or Won't? Finding the Cause**: work out whether a gap comes from skill, clarity, obstacles or consequences before choosing what to do. Model: Mager and Pipe's performance analysis (_Analyzing Performance Problems_, 1970). Scenario: **Alex**, Kwame.
4. **Recognition That Works**: specific, timely recognition that fits the person, so it feeds their sense of competence and belonging. Model: self-determination theory (Deci & Ryan, 1985). Scenario: **Mei**, Rosa.
5. **The Informal Performance Conversation**: an early, private, two-way conversation about a gap: what's expected, what's happening, and an agreed way forward. Builds on SBI and GROW without teaching them again. Model: feedforward (Goldsmith, 2002). Scenario: **Tomasz**.
6. **Writing a Fair Performance Review**: base a review on evidence from the whole period and check it for recency, halo and horns bias. Model: the halo effect (Thorndike, 1920) and rater error (Murphy & Cleveland, _Understanding Performance Appraisal_, 1995). Scenario: **Rosa**.
7. **Ratings and Calibration**: rate against described behaviour, not likeability, and compare ratings fairly with other managers. Model: behaviourally anchored rating scales (Smith & Kendall, 1963). Scenario: **Martin**, Tomasz.
8. **Supporting Your Strongest Performers**: notice, thank and keep your best people, and find out what would make them stay. It is about recognising and keeping them, not growth plans or stretch work (Mentoring & Growing People, Lessons 5 and 7). Model: the stay interview (Finnegan, _The Power of Stay Interviews_, 2012). Scenario: **Rosa**, Martin.
9. **Formal Improvement Plans**: when informal support hasn't worked, a fair, written plan with clear goals, support and review dates, agreed with HR. Model: SMART objectives (Doran, 1981). Scenario: Jordan, a weekend barista (a one-off person), with **Rosa** as the shift lead who supports him.
10. **When It's Not Working Out**: ending a role with dignity: the manager's part, what HR leads on, and looking after the rest of the team. Model: procedural justice (Leventhal, 1980; Brockner, 1994). Scenario: Jordan again, and **Tomasz**, who asks what's going on.

Cheatsheets: **Performance Conversation Planner**, **Review-Writing Bias Checklist**, **Can't or Won't? Guide**.

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Lessons 9 and 10 use Jordan, a weekend barista who appears only in this Course, so no member of the Learn Café team goes through a formal process. Scenes in Lessons 1 (AMO), 3 (the can't-or-won't flow) and 7 (a rating scale with behaviour anchors) only. Lessons 9 (formal improvement plans) and 10 (ending employment) have an HR Callout.

### 10.16 Hiring & Onboarding

Subject: Leadership & Management. Topic Tags: People Management, Hiring. Recommended Courses: Becoming a Manager.

Bringing someone new into the team, from deciding to hire to a new starter's first 90 days. The café is opening on Sunday mornings, and Martin agrees a new part-time barista. Job candidates, including Sam, who gets the job, appear as one-off people and don't join the Learn Café team. Onboarding is the manager's job; mentoring a new starter stays in Mentoring & Growing People.

1. **Do You Need to Hire?**: before you hire, check whether you can build skills in the team, borrow help or change the work instead. Model: build, buy or borrow (Ulrich and colleagues; Ulrich, Younger, Brockbank & Younger, _HR Transformation_, 2009). Scenario: **Martin**, Tomasz.
2. **Writing the Role**: describe the job and the must-haves honestly, cut needless requirements and use language that welcomes everyone. Model: gendered wording in job adverts (Gaucher, Friesen & Kay, _Journal of Personality and Social Psychology_, 2011). Scenario: **Alex**.
3. **Shortlisting Fairly**: agree the criteria before reading applications, score every one against them and keep personal connections out of it. Model: the CV callback study (Bertrand & Mullainathan, _American Economic Review_, 2004). Scenario: **Rosa**.
4. **Structured Interview Questions**: ask every candidate the same job-related questions about what they've done and would do, and agree what a good answer looks like. Model: structured, behavioural and situational interviews (Schmidt & Hunter, _Psychological Bulletin_, 1998; Latham et al., 1980); STAR answers mentioned briefly. Scenario: **Kwame**.
5. **Running the Interview**: welcome the candidate, ask the same questions, take notes, leave time for their questions and offer adjustments. Model: independent interviewers and comparing like with like (Bohnet, _What Works_, 2016). Scenario: **Tomasz**, with Sam and another candidate as one-off people.
6. **Making the Decision**: score each candidate on their own before you discuss, then decide on the evidence, not the "vibe". Model: independent assessments before discussion (Kahneman, Sibony & Sunstein, _Noise_, 2021). Scenario: **Tomasz**, Rosa.
7. **Making the Offer, and Saying No Kindly**: make a clear offer, and tell the other candidates promptly, kindly and honestly. Model: applicant reactions and fair treatment (Gilliland, _Academy of Management Review_, 1993). Scenario: **Martin**, with Sam and an unsuccessful candidate as one-off people.
8. **Before Day One**: get the rota, kit, logins and welcome ready so day one feels planned. Model: preboarding (Bauer, _Onboarding New Employees_, SHRM Foundation, 2010). Scenario: **Rosa**, Kwame.
9. **The First Two Weeks**: plan the first fortnight around the rules, the role, the culture and the people. Model: the four Cs of onboarding (Bauer, 2010). Scenario: **Mei**, with Sam.
10. **Checking In at 30, 60 and 90 Days**: regular check-ins on the new starter's first 90 days (not the manager's own, which is Becoming a Manager, Lesson 2): role clarity, confidence and fitting in. Model: newcomer adjustment (Bauer, Bodner, Erdogan, Truxillo & Tucker, _Journal of Applied Psychology_, 2007). Scenario: **Rosa**, with Sam.

Cheatsheets: **Interview Scorecard Template**, **Structured Interview Question Bank**, **Onboarding Checklist**.

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Scenes in Lessons 4 (a structured question and its STAR answer), 6 (the scorecard) and 9 (the four Cs) only. Lessons 3 (fair selection and protected characteristics), 5 (adjustments for candidates) and 7 (offers, pay and contracts) have an HR Callout.

### 10.17 Running Great Meetings

Subject: Leadership & Management. Topic Tags: Communication, Teamwork. No Recommended Courses: it is an entry point that needs no other Course.

Group meetings that are worth the time. 1:1s stay in Becoming a Manager.

1. **Do We Need This Meeting?**: decide whether something needs a meeting at all, or a message, a document or a quick chat. Model: meeting science (Rogelberg, _The Surprising Science of Meetings_, 2019). Scenario: **Martin**.
2. **Purpose, Outcome, Agenda**: say what the meeting is for and what it should produce, and write the agenda as questions to answer. Model: agenda items as questions (Schwarz, _Harvard Business Review_, 2015). Scenario: **Rosa**.
3. **Facilitating the Room**: guide the discussion from opening up ideas, through the messy middle, to agreeing. Model: the diamond of participatory decision-making (Kaner et al., _Facilitator's Guide to Participatory Decision-Making_, 1996). Scenario: **Tomasz**, Alex.
4. **Getting Everyone Heard**: use simple structures so quiet voices are heard, not just the loudest. Model: 1-2-4-All (Lipmanowicz & McCandless, _Liberating Structures_, 2013, openly licensed). Scenario: **Mei**, Kwame.
5. **Making Decisions in Meetings**: agree how you'll decide before you start, and use consent or a quick Fist to Five to check where people are. Model: consent decision-making (Endenburg's sociocracy; Endenburg, _Sociocracy: The Organization of Decision-Making_, 1998) and Fist to Five. Scenario: **Rosa**, Tomasz, Alex.
6. **Team Meetings and Stand-ups**: short, regular team check-ins that stay on time and end with what happens next. Model: the Daily Scrum (Schwaber & Sutherland, _The Scrum Guide_, 2020, openly licensed). Scenario: **Tomasz**, Kwame.
7. **Running a Retrospective**: look back together without blame and agree one or two things to change. Model: the five stages of a retrospective (Derby & Larsen, _Agile Retrospectives_, 2006) and the Prime Directive (Kerth, 2001). Scenario: **Alex**, Kwame, Rosa.
8. **Remote and Hybrid Meetings**: run a meeting so people joining from elsewhere take part as fully as people in the room. It is about running the meeting; how a remote or hybrid team works day to day lives in Building High-Performing Teams, Lesson 9. Model: "one remote, all remote" (remote-first meeting practice; GitLab's openly licensed handbook, read 2026). Scenario: **Kwame**, Martin.
9. **Workshops and Brainstorms**: get more and better ideas by letting people think alone first, then build on each other's. Model: brainstorming (Osborn, 1953), production blocking (Diehl & Stroebe, 1987) and 6-3-5 brainwriting (Rohrbach, 1969). Scenario: **Alex**, Mei.
10. **Notes, Actions and Follow-up**: record decisions and actions with an owner and a date, share them quickly and check them next time. Model: meeting follow-through (Rogelberg, 2019). Scenario: **Martin**, Tomasz.

Cheatsheets: **Meeting Planner**, **Facilitation Moves**, **Retro Formats**.

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Because it is an entry point, its Overview introduces the Learn Café team without assuming Becoming a Manager. Scenes in Lessons 3 (the diamond of participation), 5 (ways to decide) and 7 (the five stages of a retrospective) only. No HR Callouts.

### 10.18 Building High-Performing Teams

Subject: Leadership & Management. Topic Tags: People Management, Teamwork. Recommended Courses: Becoming a Manager.

Turning a group of people into a team.

1. **What Makes a Team Work**: the conditions that make teams succeed: a real team, a compelling direction, the right structure, a supportive setting and good coaching. Model: Hackman's conditions for team effectiveness (_Leading Teams_, 2002), with Google's Project Aristotle (re:Work, 2015). Scenario: **Martin**.
2. **Psychological Safety**: a team where people can admit mistakes, ask questions and disagree without fear, while still keeping high standards. Model: psychological safety (Edmondson, _Administrative Science Quarterly_, 1999; _The Fearless Organization_, 2018). Scenario: **Mei**, Rosa.
3. **How Teams Grow**: teams go through forming, storming, norming and performing, and what you do changes at each stage. Model: Tuckman's stages (1965; Tuckman & Jensen, 1977). Scenario: **Rosa**, Kwame.
4. **Agreeing Team Norms**: agree together how you work, written down in a short team charter you revisit. Model: team charters (Mathieu & Rapp, _Journal of Applied Psychology_, 2009). Scenario: **Alex**, Tomasz, Mei.
5. **Building Trust**: trust grows from ability, care and integrity, shown in small, reliable actions. Model: the ability, benevolence and integrity model of trust (Mayer, Davis & Schoorman, _Academy of Management Review_, 1995); Lencioni's _The Five Dysfunctions of a Team_ (2002) mentioned briefly with further reading. Scenario: **Kwame**, Tomasz.
6. **Healthy Debate and "Disagree and Commit"**: encourage open disagreement about the work, then everyone backs the decision. It is about productive disagreement, not resolving conflict (Becoming a Manager, Lesson 10). Model: task and relationship conflict (Jehn, _Administrative Science Quarterly_, 1995) and "disagree and commit" (Grove, _High Output Management_, 1983). Scenario: **Rosa**, Alex.
7. **Inclusion and Belonging**: help everyone feel they belong and can be themselves, and notice who gets left out. Model: inclusion as belonging plus uniqueness (Shore et al., _Journal of Management_, 2011). Scenario: **Kwame**, Mei.
8. **A Shared Team Purpose**: agree why the team exists and what it is for. It is about the team's purpose, not setting individual goals (Becoming a Manager, Lesson 7). Model: compelling direction (Haas & Mortensen, _Harvard Business Review_, 2016). Scenario: **Martin**, Rosa, Kwame.
9. **Leading a Remote or Hybrid Team**: how a team that isn't always in one place works day to day: staying connected, sharing information and being fair. Running meetings lives in Running Great Meetings, Lesson 8. Model: working across distance (Neeley, _Remote Work Revolution_, 2021). Scenario: **Kwame**, Alex.
10. **Keeping a Team Healthy**: check the team's health regularly and act on what it tells you. Model: the squad health check (Kniberg, 2014, openly published). Scenario: **Tomasz**, Alex, Mei, Rosa.

Cheatsheets: **Team Charter Template**, **Psychological Safety Check**, **Team Health Check**.

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Scenes in Lessons 1 (Hackman's conditions), 2 (psychological safety and standards) and 3 (Tuckman's stages) only. Lessons 7 (protected characteristics) and 9 (who can work from where is a policy question) have an HR Callout.

### 10.19 Leading Through Change

Subject: Leadership & Management. Topic Tags: People Management, Change. Recommended Courses: Becoming a Manager, Difficult Conversations, so its Suggested Path is Becoming a Manager → Difficult Conversations → Leading Through Change.

Helping a team through change you didn't choose, and change you start. Martin decides to bring in table ordering through the app and a new till, and later to close the evening shift. It uses Difficult Conversations skills (bad news, strong emotions) without teaching them again.

1. **Why Change Is Hard**: change is the event; transition is what people go through: an ending, an in-between and a new beginning. Model: Bridges' transition model (_Managing Transitions_, 1991). Scenario: **Rosa**.
2. **Making Sense of the Change Yourself**: understand the change and how you feel about it before you lead anyone through it. Model: sensemaking (Weick, _Sensemaking in Organizations_, 1995). Scenario: **Martin**.
3. **Explaining the Why**: tell a clear change story: why, what's changing, what isn't and what it means for each person. Model: the change story (Lawson & Price, _McKinsey Quarterly_, 2003). Scenario: **Tomasz**, Alex, Mei.
4. **The Change Curve**: people react to change at different speeds and in different ways, and what helps changes along the way. Model: the change curve, adapted from Kübler-Ross (_On Death and Dying_, 1969), with its limits. Scenario: **Kwame**, Mei.
5. **Listening to Resistance**: treat resistance as information about the change, not a problem with the person. Model: resistance as a resource (Ford, Ford & D'Amelio, _Academy of Management Review_, 2008). Scenario: **Rosa**.
6. **Rumours and Uncertainty**: fill the gap before rumours do: say what you know, what you don't and when you'll know more. Model: the psychology of rumour (DiFonzo & Bordia, _Rumor Psychology_, 2007). Scenario: **Alex**, Tomasz.
7. **Leading a Change You Disagree With**: speak up honestly in private, then lead the decision well, or know when you can't. Model: exit, voice and loyalty (Hirschman, 1970). Scenario: **Martin**, Tomasz.
8. **Restructures and Redundancies**: your part in a restructure: what HR leads on, telling people with care, and looking after those who stay. Model: procedural justice and survivor reactions (Brockner, 1994). Scenario: **Tomasz**, Martin, with Priya, an evening barista (a one-off person).
9. **Making Change Stick**: keep the change going after the launch, celebrate early wins and build it into how things are done. Model: Kotter's eight steps (_Leading Change_, 1996). Scenario: **Kwame**, Rosa, Alex.
10. **Proposing a Change Yourself**: turn an idea into a small, testable proposal: the problem, a trial and how you'll know it worked. Stakeholder mapping and persuasion stay in Influencing & Stakeholder Management. Model: Plan-Do-Study-Act (Deming; Langley et al., _The Improvement Guide_, 1996). Prosci's ADKAR mentioned briefly with further reading. Scenario: **Martin**, Kwame.

Cheatsheets: **Change Conversation Planner**, **Transition Model at a Glance**, **Change Communication Plan**.

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Lesson 8 uses Priya, an evening barista who appears only in this Course, so no member of the Learn Café team loses their job. Scenes in Lessons 1 (Bridges' transition model), 4 (the change curve) and 9 (Kotter's eight steps) only. Lesson 8 (restructures and redundancies) has an HR Callout.

### 10.20 Influencing & Stakeholder Management

Subject: Leadership & Management. Topic Tags: Communication. Recommended Courses: Becoming a Manager.

Getting things done through people you don't manage. Martin is the main person to manage up to. Other people outside the team, such as Hannah, who runs the bakery next door, the milk supplier's account manager and Lena, who runs Martin's market stall, appear as one-off people.

1. **Influence Without Authority**: you get help from people you don't manage by understanding what they value and giving before you ask. Model: influence through exchange, "currencies" (Cohen & Bradford, _Influence Without Authority_, 1989). Scenario: **Tomasz**, with Hannah.
2. **Mapping Your Stakeholders**: list who is affected by or can affect your plan, map their power and interest, and plan how to involve each. Model: the power/interest grid (Mendelow, 1991; Eden & Ackermann, _Making Strategy_, 1998). Scenario: **Kwame**, Alex.
3. **Managing Up**: build a working relationship with your own manager that suits you both. Model: managing your boss (Gabarro & Kotter, _Harvard Business Review_, 1980). Scenario: **Martin**.
4. **Building Relationships Before You Need Them**: invest in a wide network of working relationships now, so help is there later. Model: strong and weak ties (Granovetter, _American Journal of Sociology_, 1973). Scenario: **Rosa**, Kwame.
5. **Making a Persuasive Case**: build a case on evidence and the other person's interests, and use the principles of persuasion honestly. Model: the principles of persuasion (Cialdini, _Influence_, 1984), used ethically. Scenario: **Martin**, Alex.
6. **Negotiating**: focus on interests, not positions, look for options that work for both and know your best alternative. Model: principled negotiation and BATNA (Fisher & Ury, _Getting to Yes_, 1981). Scenario: **Rosa**, with the milk supplier's account manager.
7. **Pushing Back Upwards**: say no, or "not like this", to your own manager and senior people, while protecting the relationship. Prioritising and saying no to requests generally stays in Becoming a Manager, Lesson 8. Model: the positive no, "Yes! No. Yes?" (Ury, _The Power of a Positive No_, 2007). Scenario: **Martin**, Tomasz.
8. **Working Across Teams**: work well with teams you don't lead by agreeing shared goals, roles and how you'll stay in touch. Model: boundary spanning (Ancona & Caldwell, _Administrative Science Quarterly_, 1992). Scenario: **Kwame**, Alex, with Lena.
9. **Presenting to Senior People**: lead with the answer, then the reasons, then the detail. Model: the pyramid principle and SCQA (Minto, _The Pyramid Principle_, 1987). Scenario: **Martin**, Kwame.
10. **Handling Office Politics Ethically**: read the politics around you and act with integrity, without playing games. Model: political skill (Ferris et al., _Journal of Management_, 2005). Scenario: **Alex**, Martin, with Lena.

Cheatsheets: **Stakeholder Map Template**, **Managing Up Checklist**, **Negotiation Planner**.

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Scenes in Lessons 2 (the power/interest grid), 6 (positions, interests and BATNA) and 9 (the pyramid) only. No HR Callouts.

### 10.21 Wellbeing & Resilience

Subject: Leadership & Management. Topic Tags: People Management, Wellbeing. Recommended Courses: Becoming a Manager.

Looking after your team and yourself. Managers are never taught to diagnose or counsel: every Lesson keeps to spotting, listening and pointing people to the right help.

**Support signposting (decided in #381):** there is no new standard callout. Every Lesson that touches mental health (Lessons 2, 3, 5, 7 and 10) has a plain-text Step or paragraph that points to professional help, such as an employee assistance programme, a doctor, a local helpline or, if someone is in immediate danger, the emergency services. It is written in the Lesson's own words, never names a country's services, and sits alongside the HR Callout where there is one. This keeps the HR Callout's fixed wording for policy and law, and needs no new platform feature or glossary term.

1. **Why Wellbeing Is Part of the Job**: how much work asks of people, and the support they have to meet it, affects their health and their work, and a manager shapes both. Model: the job demands-resources model (Bakker & Demerouti, _Journal of Managerial Psychology_, 2007). Scenario: **Martin**.
2. **Spotting the Signs of Stress**: notice changes from someone's usual self and ask, rather than guess or diagnose. Model: stress as appraisal of demands and resources (Lazarus & Folkman, _Stress, Appraisal, and Coping_, 1984). Scenario: **Tomasz**.
3. **Starting a Wellbeing Conversation**: pick a private moment, ask openly, ask twice, listen and agree a next step. Model: "ask twice" (Time to Change, run by the charities Mind and Rethink Mental Illness, 2007–2021). Scenario: **Tomasz**.
4. **Workload and a Sustainable Pace**: high demands are hardest when people have little control or support, so balance the load and give people a say. Model: the job demand-control(-support) model (Karasek, 1979; Johnson & Hall, 1988), and sustainable pace (Agile Manifesto principles, 2001). Scenario: **Kwame**, Martin.
5. **Burnout**: burnout comes from the job, not a weak person, and shows up as exhaustion, cynicism and feeling ineffective. Model: Maslach's six areas of worklife (Maslach & Leiter, _The Truth About Burnout_, 1997); burnout as an occupational phenomenon (World Health Organization, ICD-11, 2019). Scenario: **Rosa**.
6. **Adjustments and Flexible Working**: talk openly about changes to the job that help someone work well, and involve HR on what's possible. Model: job crafting (Wrzesniewski & Dutton, _Academy of Management Review_, 2001). Scenario: **Alex**.
7. **Supporting Someone Through a Hard Time**: support someone through grief or a family crisis with flexibility, kindness and no pressure to explain. Model: the dual process model of coping with bereavement (Stroebe & Schut, _Death Studies_, 1999). Scenario: **Kwame**.
8. **Building Team Resilience**: help the team prepare for pressure, manage it together and recover afterwards. Model: minimise, manage and mend (Alliger, Cerasoli, Tannenbaum & Vessey, _Organizational Dynamics_, 2015). Scenario: **Rosa**, Tomasz, Alex, Mei.
9. **Boundaries and Your Own Wellbeing**: look after yourself too, by switching off and recovering, and show the team it's normal. Model: recovery experiences (Sonnentag & Fritz, _Journal of Occupational Health Psychology_, 2007). Scenario: **Martin**, Rosa.
10. **Knowing Your Limits and Where to Point People**: know what's your job and what isn't, and how to point someone to the right help, urgently if needed. Model: stepped care (Bower & Gilbody, _British Journal of Psychiatry_, 2005). Scenario: **Mei**, Rosa.

Cheatsheets: **Wellbeing Conversation Guide**, **Burnout Warning Signs**, **Where to Get Support Template**.

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Scenes in Lessons 1 (job demands and resources), 5 (Maslach's six areas) and 8 (minimise, manage, mend) only. Lessons 6 (adjustments and flexible working) and 7 (leave and support at a hard time) have an HR Callout.

### 10.22 The Command Line

Subject: Technology. Topic Tags: Command Line. Recommended Courses: none. It opens the Technology Suggested Path The Command Line → Networking for Developers.

1. What Is the Shell?
2. Finding Your Way
3. Files & Folders
4. Reading Files
5. Pipes & Redirection
6. Searching
7. Text Tools
8. Permissions & Ownership
9. Processes & Jobs
10. Environment Variables & PATH
11. Your First Shell Script

Cheatsheets: **Shell Everyday Commands**, **Pipes & Text Tools**, **Shell Scripting Basics**.

Hands-on: Terminal Labs run bash (and zsh where it differs) against `learn-cli-practice`. macOS and Linux natively; Windows Learners use WSL, with a setup note in Lesson 1. PowerShell is not covered. No Cloud Lessons. Lab output is from GNU tools on Linux (what WSL Learners see too); Steps point out where macOS's own versions print something different.

### 10.23 Networking for Developers

Subject: Technology. Topic Tags: Networking. Recommended Courses: The Command Line, so the Technology Suggested Path is The Command Line → Networking for Developers.

1. How Networks Fit Together
2. IP Addresses & Subnets
3. TCP, UDP & Ports
4. DNS
5. HTTP Over the Wire
6. TLS & HTTPS
7. Proxies & Reverse Proxies
8. Load Balancers
9. Firewalls & NAT
10. Debugging Connections

Cheatsheets: **Network Debugging Commands**, **Ports & Protocols**, **DNS Records at a Glance**.

Hands-on: Terminal Labs run `ping`, `dig`, `nc`, `ss`, `traceroute`, `curl -v`, `openssl` and `docker compose` against `learn-networking-practice`. No Cloud Lessons.

### 10.24 API Design

Subject: Development Fundamentals. Topic Tags: APIs (new), Software Design. Recommended Courses: none. Released after Courses 13–22, as the first of ten more Development Fundamentals Courses.

1. What Makes a Good API
2. Resources & URLs
3. HTTP Methods & Status Codes
4. Request & Response Shapes
5. Errors That Help
6. Pagination, Filtering & Sorting
7. Idempotency & Safe Retries
8. Versioning & Breaking Changes
9. Contracts with OpenAPI
10. Choosing a Style: REST, RPC, GraphQL & Events

Cheatsheets: **HTTP Status Codes at a Glance**, **API Design Checklist**.

Hands-on: a Python 3 Learn Café ordering API (menu, orders and customers) built with **FastAPI**, pinned, in the API Design Practice Repository ([ADR 0020](../architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)). FastAPI generates the OpenAPI document that Lessons 4, 8 and 9 rely on. Terminal Labs run `python -m cafe serve`, `curl`, `pytest` (through FastAPI's test client) and `git` against `learn-api-practice`. Authentication and rate limiting are left to Secure Coding. HTTP's own mechanics (headers, cookies, caching, CORS and `curl` itself) are taught in HTTP & curl (§10.26). No Cloud Lessons.

### 10.25 Secure Coding

Subject: Development Fundamentals. Topic Tags: Security (new), APIs. Recommended Courses: API Design, so the Suggested Path is API Design → Secure Coding. Released after API Design.

1. Thinking Like an Attacker
2. Never Trust Input
3. Injection
4. Passwords & Authentication
5. Access Control
6. Secrets & Configuration
7. Cross-Site Scripting & Output Encoding
8. Rate Limits & Abuse
9. Dependencies & Supply Chain
10. Secure by Default

Cheatsheets: **OWASP Top 10 at a Glance**, **Secure Code Review Checklist**.

Hands-on: a separate Practice Repository built from the API Design café API, with one deliberate weakness planted for each Lesson. Each Lesson goes exploit (with `curl` or a failing test), then fix, then the tests stay green, with a tag for each Lesson's vulnerable start and fixed end. Lesson 1 and the README carry an ethics rule: **only ever attack your own local copy**, never a system you don't own or haven't been given written permission to test. The server only listens on `127.0.0.1`, so the weaknesses can't be reached from another computer. Terminal Labs run `python -m cafe serve`, `curl`, `pytest`, `pip-audit` and `git` against `learn-secure-practice`. No Cloud Lessons.

### 10.26 HTTP & curl

Subject: Technology. Topic Tags: APIs. Recommended Courses: none.

1. How the Web Talks
2. Anatomy of an HTTP Request
3. Methods & Status Codes
4. Headers & Content Types
5. Cookies & Sessions
6. Caching & Conditional Requests
7. CORS
8. Authentication on the Wire
9. curl in Depth
10. Calling APIs from the Shell

Cheatsheets: **curl Essentials**, **HTTP Headers at a Glance**.

Hands-on: How HTTP works and how to use it from the terminal. Terminal Labs run `curl` and `jq` against the Sample App's `/api/` (§10.1), started with `docker compose`. No Cloud Lessons. This Course teaches HTTP's mechanics; designing an API (resources, error shapes, pagination, versioning) is left to API Design (§10.24), which Learners are pointed to next. Networking for Developers' HTTP Over the Wire Lesson recommends this Course for the detail.

### 10.27 Data Structures & Algorithms

Subject: Development Fundamentals. Topic Tags: Algorithms (new). Recommended Courses: none. Released after Secure Coding.

1. Why Data Structures Matter
2. Big-O in Plain English
3. Lists & Arrays
4. Dictionaries, Sets & Hashing
5. Stacks & Queues
6. Recursion
7. Searching & Sorting
8. Trees
9. Graphs
10. Choosing the Right Structure

Cheatsheets: **Big-O at a Glance**, **Which Data Structure When?**.

Hands-on: a Python 3 Learn Café set of everyday problems in the Data Structures & Algorithms Practice Repository: the order queue, menu lookup, a loyalty leaderboard and a delivery-route graph, using only the standard library plus `pytest`. Each Lesson builds a small version of a structure by hand to show how it works, then swaps in Python's built-in (`list`, `dict`, `set`, `collections.deque`, `heapq`, `bisect`) and compares the two with `python -m timeit`. The focus is practical, keeping the café's code fast, not interview drill: Lesson 10 mentions coding interviews briefly, with no LeetCode-style puzzles. Terminal Labs run `python`, `python -m timeit`, `pytest` and `git` against `learn-dsa-practice`. No Cloud Lessons.

### 10.28 Databases & Data Modelling

Subject: Development Fundamentals. Topic Tags: Databases (new). Recommended Courses: none. Released after Data Structures & Algorithms.

1. Why Databases?
2. Tables, Rows & Keys
3. Modelling the Café
4. Querying with SQL
5. Normalisation
6. Indexes
7. Transactions & ACID
8. Isolation & Lost Updates
9. Migrations
10. SQL or NoSQL?

Cheatsheets: **SQL at a Glance**, **Data Modelling & Normal Forms**.

Hands-on: a Python 3 Learn Café database in SQLite through Python's built-in `sqlite3` module, in the Databases & Data Modelling Practice Repository. Learners write raw SQL, not an ORM (one Step explains what ORMs do). Migrations are numbered `.sql` files run by a tiny runner, not Alembic. "SQL or NoSQL?" uses SQLite JSON columns for the document idea and a Python dict for key-value, with no extra installs (no MongoDB or Redis). Lesson 8 sticks to database transactions and isolation; threads, locks and `asyncio` stay in Concurrency & Async, and each Course mentions the other. Terminal Labs run `python -m sqlite3`, `python`, `pytest` and `git` against `learn-db-practice`. PostgreSQL itself, `psql` and running a database server are taught in SQL & PostgreSQL (§10.31). No Cloud Lessons.

### 10.29 Debugging & Troubleshooting

Subject: Development Fundamentals. Topic Tags: Debugging (new), Testing. Recommended Courses: none; the Course Overview mentions Test-Driven Development and Git as useful companions. Released after Databases & Data Modelling.

1. A Debugging Mindset
2. Reading Error Messages & Stack Traces
3. Reproducing the Bug
4. Print Debugging & Logging
5. Stepping Through with pdb
6. Narrowing It Down
7. Finding the Commit with git bisect
8. Bugs That Hide
9. Debugging Code You Didn't Write
10. After the Fix

Cheatsheets: **pdb Commands at a Glance**, **Debugging Checklist**.

Hands-on: a small Python 3 Learn Café codebase in the Debugging & Troubleshooting Practice Repository, with one planted bug per Lesson and a tag for each Lesson's buggy start and fixed end; Lesson 7 gets a history of about 30 commits with one bad commit hidden in it. Lesson 3 builds on Test-Driven Development's "a bug fix starts with a failing test" and focuses on finding the minimal repro; Lesson 7 automates `git bisect run` and points to the Git Course for the basics. TDD and Git basics are linked to, not re-taught. `pdb` is taught in Terminal Labs; one Step says IDE debuggers use the same ideas, with links to their docs and no screenshots. Terminal Labs run `python`, `python -m pdb`, `pytest` and `git` against `learn-debug-practice`. No Cloud Lessons.

### 10.30 Clean Code

Subject: Development Fundamentals. Topic Tags: Code Quality (new), Software Design. Recommended Courses: none. SOLID Principles gains Clean Code as a Recommended Course on release (replaced by Object-Oriented Programming when that is released, §10.41). Released after Debugging & Troubleshooting.

1. Why Readability Matters
2. Names That Explain
3. Small, Focused Functions
4. Comments, Docstrings & Self-Explaining Code
5. Formatting & Linters
6. Type Hints for Readers
7. Handling Errors Cleanly
8. Spotting Code Smells
9. Keep It Simple: YAGNI, DRY & KISS
10. Code That's Easy to Review

Cheatsheets: **Clean Code Checklist**, **Python Naming & Style Quick Reference**.

Hands-on: a Python 3 Learn Café receipts and loyalty module in the Clean Code Practice Repository that works and passes its tests, but is hard to read. Each Lesson makes it more readable while the tests stay green, with a tag per Lesson. Scope is readability at the line and function level; structural refactoring stays in SOLID Principles, and code smells are spotted here at line and function level only (SOLID's Cheatsheet covers the principle that fixes each, so there is no code-smells Cheatsheet here). `ruff` and `mypy` are pinned developer tools, like `pytest` (§10.1). Terminal Labs run `ruff check`, `ruff format`, `mypy`, `pytest` and `git` against `learn-clean-practice`. No Cloud Lessons.

### 10.31 SQL & PostgreSQL

Subject: Technology. Topic Tags: Databases. Recommended Courses: Docker, so the Technology Suggested Path gains Docker → SQL & PostgreSQL. Released after Databases & Data Modelling.

1. Why Databases?
2. Tables, Rows & Types
3. Querying with SELECT
4. Filtering, Sorting & Limiting
5. Joins
6. Grouping & Aggregates
7. Changing Data
8. Users, Roles & Permissions
9. Backup & Restore
10. EXPLAIN & Indexes in PostgreSQL
11. JSONB & Full-Text Search

Cheatsheets: **SQL Essentials**, **psql Commands**, **Joins at a Glance**.

Hands-on: writing SQL and running PostgreSQL. Data modelling, normalisation and database theory are left to Databases & Data Modelling (§10.28). Terminal Labs run `psql`, `pg_dump`, `pg_restore` and `docker compose` against `learn-sql-practice`, a PostgreSQL server seeded with the Learn Café's data. No Cloud Lessons; managed PostgreSQL is mentioned as a next step.

### 10.32 Terraform

Subject: Technology. Topic Tags: DevOps, Infrastructure as Code (new). Recommended Courses: Docker, so the Technology Suggested Paths gain Docker → Terraform. Released after HTTP & curl ([ADR 0021](../architectural-decision-record/0021-terraform-taught-with-the-docker-provider.md)).

1. What Is Infrastructure as Code?
2. Providers, Resources & State
3. Plan & Apply
4. Variables, Outputs & Locals
5. Data Sources & Dependencies
6. Modules
7. Remote State & Locking
8. Terraform in the Cloud
9. Workspaces & Environments
10. Terraform in CI/CD
11. Drift, Import & Refactoring

Cheatsheets: **Terraform CLI Essentials**, **HCL Reference**, **State at a Glance**.

Hands-on: Lessons use the **Docker provider** on the Learner's own computer, at no cost. Only Lesson 8 is a **Cloud Lesson** (AWS only), with a Cost Callout and a Clean-up Step. Terraform is taught; OpenTofu is explained in Lesson 1 with how to swap it in. Cloud consoles are not taught. Terminal Labs run `terraform` and `docker` against `learn-terraform-practice`. Lesson 7 keeps the state in a PostgreSQL database on the Learner's computer (the `pg` backend, which locks), and explains the S3 backend that a team on AWS would use. Lesson 10 recommends GitHub Actions for CI/CD.

### 10.33 Observability

Subject: Development Fundamentals, taught through principles that apply whatever tools a team uses (a Technology Course on a Grafana and Prometheus stack may follow). Topic Tags: Observability (new). Recommended Courses: Debugging & Troubleshooting, so the Suggested Path is Debugging & Troubleshooting → Observability. Planned after Software Architecture Styles, but released as soon as it is complete (§10).

1. Why Observability?
2. Logs That Help
3. Log Context & Correlation IDs
4. Metrics
5. What to Measure
6. Traces & Spans
7. Following a Request Across Services
8. OpenTelemetry
9. Alerts That Matter
10. Debugging Production with Telemetry

Cheatsheets: **Logs, Metrics & Traces at a Glance**, **SLO & Alerting Checklist**.

Hands-on: two small Python 3 Learn Café services, **Orders** and **Kitchen**, in the Observability Practice Repository, run as plain standard-library `http.server` processes so traces have a real hop to follow, with a load script that triggers a slow path and a failing path, and a tag per Lesson. Structured logging uses Python's `logging`; metrics and traces use the OpenTelemetry Python SDK (pinned, [ADR 0020](../architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)) printing to the console (into files, one JSON object per line), with no Grafana, Prometheus or Jaeger stack. A small `python -m cafe trace <trace-id>` command prints a text waterfall of spans from the exported JSON; Terminal Labs show both the raw JSON and the waterfall. Terminal Labs run `python -m cafe up`, the load script, `python -m cafe trace`, `curl`, `pytest` and `git` against `learn-observability-practice`. No Cloud Lessons.

### 10.34 Functional Programming Concepts

Subject: Development Fundamentals. Topic Tags: Software Design. Recommended Courses: Clean Code, so the Development Fundamentals Suggested Paths gain Clean Code → Functional Programming Concepts. Released after Clean Code.

1. What Is Functional Programming?
2. Pure Functions
3. Immutability
4. Functions as Values
5. Higher-Order Functions
6. Comprehensions & Generators
7. Closures & Partial Application
8. Composition & Pipelines
9. Lazy Evaluation with itertools
10. Functional Core, Imperative Shell

Cheatsheets: **Functional Python at a Glance**, **Pure or Not? Side Effects Checklist**.

Hands-on: The Learn Café's daily sales report in the Functional Programming Concepts Practice Repository: imperative Python 3 full of mutation and hidden I/O, reshaped Lesson by Lesson into a pure functional core with a thin I/O shell, with a tag per Lesson. Python only; Lesson 1 mentions Haskell, Elixir and F# with no code in them. Property-based tests with `hypothesis` (a pinned developer tool, §10.1) are introduced in Pure Functions and used again in Lesson 10. Terminal Labs run `python`, `pytest` and `git` against `learn-fp-practice`. No Cloud Lessons.

### 10.35 Redis & Caching

Subject: Technology. Topic Tags: Databases. Recommended Courses: Docker, so the Technology Suggested Paths gain Docker → Redis & Caching. Released after SQL & PostgreSQL.

1. Why Cache?
2. Redis Basics
3. Data Types
4. Expiry & Eviction
5. Caching Patterns
6. Cache Invalidation
7. Pub/Sub & Streams
8. Rate Limiting & Counters
9. Persistence & Durability
10. Redis in Production

Cheatsheets: **redis-cli Essentials**, **Caching Patterns at a Glance**.

Hands-on: Redis is taught; Valkey, the open-source fork, is explained in Lessons 1 and 10 and takes the same commands. Terminal Labs run `redis-cli`, `curl` and `docker compose` against `learn-redis-practice`: Redis next to a deliberately slow Learn Café menu service. No Cloud Lessons; managed Redis is mentioned as a next step.

### 10.36 CI/CD with GitHub Actions

Subject: Technology. Topic Tags: DevOps. Recommended Courses: Git, Docker, so it extends the Technology Suggested Paths from Git and from Docker. Released after Redis & Caching.

1. What Is CI/CD?
2. Workflows, Jobs & Steps
3. Triggers & Events
4. Running Tests on Every Push
5. Matrix Builds & Caching
6. Secrets & Variables
7. Building & Pushing a Docker Image
8. Artifacts & Reusable Workflows
9. Environments, Approvals & Deployments
10. Securing Your Pipelines

Cheatsheets: **Workflow Syntax**, **Common Workflow Recipes**, **Pipeline Security Checklist**.

Hands-on: The Learner copies the Sample App into their own GitHub repository and builds workflows there. Terminal Labs run `git`, `gh` (`gh workflow`, `gh run watch`, `gh secret`) and `docker`. Free-tier Actions minutes only; no Cloud Lessons.

### 10.37 Concurrency & Async

Subject: Development Fundamentals. Topic Tags: Concurrency (new). Recommended Courses: none. Released after Functional Programming Concepts.

1. Why Concurrency?
2. Threads
3. Race Conditions
4. Locks & Deadlocks
5. Producers, Consumers & Queues
6. Processes & the GIL
7. Executors with concurrent.futures
8. async and await
9. Async in Practice
10. Choosing a Model

Cheatsheets: **Threads vs Processes vs Async**, **Concurrency Bugs & Their Fixes**.

Hands-on: A Python 3 Learn Café kitchen simulation in the Concurrency & Async Practice Repository: orders are tasks, baristas are workers and a stock counter is shared, with slow I/O simulated by `sleep`, and a tag per Lesson. Race conditions are forced on purpose (a `time.sleep(0)` between read and write, or a tiny `sys.setswitchinterval`) so Terminal Lab output is faithful every run, and tests run the fixed code many times. Free-threaded Python (3.13t and later) is explained in Lesson 6 but not required. Async uses only `asyncio`, with `asyncio.sleep` and a tiny local server on `asyncio` streams; one Step names `httpx` and `aiohttp`. Lesson 3 links to Databases & Data Modelling's Isolation & Lost Updates Lesson. Terminal Labs run `python`, `pytest` and `git` against `learn-concurrency-practice`. No Cloud Lessons.

### 10.38 Monitoring with Prometheus & Grafana

Subject: Technology. Topic Tags: DevOps, Observability. Recommended Courses: Observability and Kubernetes Fundamentals, so it extends the Technology Suggested Path Docker → Kubernetes Fundamentals; Observability is a Development Fundamentals Course, so that recommendation shows on the Course card. Released after CI/CD with GitHub Actions.

1. From Principles to a Stack
2. Collecting Logs with Loki
3. Metrics & Prometheus
4. PromQL Basics
5. Dashboards with Grafana
6. Alerting with Alertmanager
7. Traces with Tempo
8. The OpenTelemetry Collector
9. The Stack on Kubernetes
10. SLOs & Burn-Rate Alerts in Practice

Cheatsheets: **PromQL Essentials**, **Grafana Stack at a Glance**, **SLO Worksheet**.

Hands-on: The tools that put observability into practice. The principles (logs, metrics, traces, SLOs and alerting) are taught in the Development Fundamentals Observability Course, a Recommended Course, so this Course recaps them briefly and moves on to the tools. Lessons 1–8 and 10 run on Docker Compose; Lesson 9 runs on a local `kind` cluster. Terminal Labs run `docker compose`, `curl`, `promtool`, `amtool`, `logcli`, `kubectl` and `kind` against the Sample App. No Cloud Lessons.

### 10.39 Helm & GitOps

Subject: Technology. Topic Tags: Containers, DevOps. Recommended Courses: Kubernetes Fundamentals, Git, so it extends the Technology Suggested Path Docker → Kubernetes Fundamentals. Released after Monitoring with Prometheus & Grafana.

1. Why Package Kubernetes Apps?
2. Charts, Releases & Repositories
3. Installing & Upgrading Releases
4. Writing Your First Chart
5. Templates & Values
6. Dependencies & Hooks
7. What Is GitOps?
8. Argo CD Basics
9. Promoting Between Environments
10. Rollbacks & Drift

Cheatsheets: **Helm CLI Essentials**, **Chart Template Reference**, **GitOps at a Glance**.

Hands-on: Runs on a local `kind` cluster. Terminal Labs run `helm`, `kubectl`, `argocd`, `git` and `gh` against the Sample App. Argo CD syncs from a Git repository the Learner owns, on GitHub or on a practice Git server (Gitea) that runs in the cluster, so no account is needed. No Cloud Lessons. The three Cheatsheets were written first; the Course was released once all its Lessons were written too.

### 10.40 Software Architecture Styles

Subject: Development Fundamentals. Topic Tags: Architecture. Recommended Courses: Domain-Driven Design, so the Suggested Path is Clean Code → SOLID Principles → Domain-Driven Design → Software Architecture Styles.

1. What Is Software Architecture?
2. Quality Attributes & Trade-offs
3. Layered Architecture
4. The Monolith
5. The Modular Monolith
6. Microservices
7. How Services Talk
8. Data Ownership & Splitting a Database
9. Evolving an Architecture
10. Recording Decisions: ADRs & C4 Diagrams

Cheatsheets: **Architecture Styles at a Glance**, **Writing an ADR**.

Hands-on: one Python 3 Learn Café ordering app in the Software Architecture Styles Practice Repository (§10.1) that evolves across the Lessons, from one tangled file to layers, a modular monolith and a strangler-fig split. Its services run as plain Python processes on the standard library's `http.server`, started by `python -m cafe up`, with no Docker; one Step shows what Docker Compose would add and links to the Docker Course. `import-linter` is a pinned developer tool ([ADR 0020](../architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)), used from Lesson 5 and kept in the Practice Repository's CI. Lesson 10 writes into its `docs/adr/` folder. Terminal Labs run `python -m cafe up`, `curl`, `lint-imports`, `pytest` and `git` against `learn-architecture-practice`, with a tag for each Lesson. How Services Talk and Evolving an Architecture link to Event-Driven Architecture (§10.8) for asynchronous messaging and outboxes rather than re-teaching them, and Microservices links to Kubernetes Fundamentals for running services at scale. No Cloud Lessons.

### 10.41 Object-Oriented Programming

Subject: Development Fundamentals. Topic Tag: Software Design. Recommended Courses: Clean Code. SOLID Principles' Recommended Course changes from Clean Code to Object-Oriented Programming, so the Suggested Paths become Clean Code → Object-Oriented Programming → SOLID Principles → Design Patterns and Clean Code → Object-Oriented Programming → SOLID Principles → Domain-Driven Design → …. Written ahead of its place in the order, and released as soon as it is complete.

1. What Is Object-Oriented Programming?
2. Classes & Objects
3. Methods & Behaviour
4. Encapsulation
5. Inheritance
6. Polymorphism & Duck Typing
7. Abstraction with ABCs & Protocols
8. Composition over Inheritance
9. Special Methods & Dataclasses
10. When OOP Helps (and When It Doesn't)

Cheatsheets: **OOP at a Glance**, **Python Special Methods & Dataclasses**.

Hands-on: a Python 3 Learn Café till in the Object-Oriented Programming Practice Repository (§10.1) that starts working but procedural (dictionaries for menu items and orders, loose functions passing them around) and is turned into objects Lesson by Lesson, with its `pytest` suite passing throughout and a tag for each Lesson's start and end. Standard library only, plus pinned `pytest` and `mypy` (developer tools, [ADR 0020](../architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)); `mypy` checks Protocols from Lesson 7. Python only; Lesson 1 mentions Java and C# with no code in them. The Course teaches the mechanics and core ideas of OOP; design principles, named patterns, Entities and Value Objects, and the functional alternative are left to SOLID Principles (§10.7), Design Patterns (§10.11), Domain-Driven Design (§10.12) and Functional Programming Concepts, which Lessons link to rather than teaching their material. Terminal Labs run `python`, `pytest`, `mypy` and `git` against `learn-oop-practice`. No Cloud Lessons.

### 10.42 AWS CDK in TypeScript

Subject: Technology. Topic Tags: Infrastructure as Code, Cloud, DevOps. Recommended Courses: Terraform, so the Technology Suggested Path Docker → Terraform gains → AWS CDK in TypeScript. Released as soon as it is complete ([ADR 0022](../architectural-decision-record/0022-aws-cdk-taught-synth-first-in-typescript.md)).

1. What Is the AWS CDK?
2. Apps, Stacks & Constructs
3. Bootstrap & First Deploy
4. Props, Outputs & Cross-Stack References
5. Lambda Functions & API Gateway
6. DynamoDB & Permissions
7. Testing Your Infrastructure
8. Writing Your Own Constructs
9. Aspects & cdk-nag
10. Environments & Configuration
11. The Café in the Cloud
12. CDK in CI/CD
13. Refactoring & Importing

Cheatsheets: **CDK CLI Essentials**, **TypeScript for CDK**, **Testing CDK Apps**.

Hands-on: synth-first. Lessons run `cdk synth`, `cdk diff` and `npm test` (Jest with `aws-cdk-lib/assertions` and snapshots) against `learn-cdk-practice` on the Learner's own computer, at no cost and with no AWS account. Only Lessons 3 and 11 are **Cloud Lessons** (AWS), with a Cost Callout and a Clean-up Step; their output may be written by hand in CDK's and CloudFormation's real formats until it is run in a real account, with each such Lab Step listed in the Labs file. Everything is TypeScript, including the Lambda handlers (`NodejsFunction`, bundled with esbuild); no TypeScript is assumed, and Lesson 1 has a "TypeScript in 5 minutes for CDK" Step. Lesson 1 recaps infrastructure as code for Learners who skipped Terraform and compares CDK with CloudFormation and Terraform. Lesson 12 teaches GitHub Actions (synth, test, cdk-nag and diff), explains deploying with OIDC and compares CDK Pipelines without building it. LocalStack is mentioned, not taught. Cloud consoles are not taught. Terminal Labs run `cdk`, `npm`, `npx`, `aws` and `curl`.

### 10.43 Bash Scripting

Subject: Technology. Topic Tags: Command Line, Automation. Recommended Courses: The Command Line, so the Technology Suggested Paths gain The Command Line → Bash Scripting. Order 2 in Technology, straight after The Command Line.

1. From Commands to Scripts
2. Variables & Quoting
3. Conditions & `case`
4. Loops
5. Functions
6. Arguments & Options
7. Exit Codes & Failing Safely
8. Arrays, Here-docs & Reading Files
9. Linting & Testing Scripts
10. Automating Café Jobs

Cheatsheets: **Bash Syntax at a Glance**, **Writing Safe Scripts**.

Hands-on: Terminal Labs run Bash 5 scripts against `learn-bash-practice`, a folder of small Learn Café scripts (a daily sales report from the till's CSV export, a stock-check, a backup of the menu files) built up Lesson by Lesson. Every script starts `#!/usr/bin/env bash`. Lesson 1 recaps The Command Line's "Your First Shell Script" rather than repeating it, and has a setup note: Linux and WSL already have Bash 5; macOS ships Bash 3.2, so Mac Learners run `brew install bash`, and Steps flag the few features 3.2 lacks (associative arrays, `mapfile`, `${var,,}`). Lab output is from Linux, as in The Command Line. shellcheck and bats-core are pinned dev tools ([ADR 0020](../architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)); Lesson 9 teaches both. Lesson 10 teaches cron and mentions systemd timers. zsh, POSIX `sh` portability and PowerShell are mentioned, not taught. No Cloud Lessons.

### 10.44 Nginx & HTTPS

Subject: Technology. Topic Tags: Networking, DevOps. Recommended Courses: HTTP & curl, Docker, so it extends the Technology Suggested Paths from both. Order 7 in Technology, straight after Docker.

1. What Nginx Does
2. Serving Static Files
3. Reverse-Proxying the Sample App
4. location Blocks & Routing
5. HTTPS with Your Own Certificate
6. Real Certificates: Let's Encrypt & ACME
7. Load Balancing & Health Checks
8. Caching & Compression
9. Rate Limits & Security Headers
10. Logs & Troubleshooting

Cheatsheets: **Nginx Config at a Glance**, **TLS & openssl Commands**.

Hands-on: Nginx runs in `docker compose` in front of the Sample App (§10.1), using a new `compose.nginx.yaml` and an `nginx/` folder of config the Learner writes Lesson by Lesson; there is no new Practice Repository. Networking for Developers explains TLS, reverse proxies and load balancers, and its Practice Repository has the Learner read an Nginx config; HTTP & curl teaches caching headers. This Course is about writing and running the config, and points back to those Lessons rather than re-teaching them. Lesson 5 makes a local certificate authority and a server certificate with `openssl` and trusts it with `curl --cacert`. Lesson 6 explains ACME, Let's Encrypt and certbot and shows their real output formats, but does not run them, because a Learner has no public domain locally. Lesson 7 runs two copies of the Sample App. Terminal Labs run `docker compose`, `nginx -t`, `nginx -s reload`, `curl` and `openssl`. Caddy and Traefik are mentioned, not taught. No Cloud Lessons. As shipped: Nginx 1.31.0 listens on 8080 and 8443 in front of two café copies, `cafe-1` and `cafe-2`; a `tools` container (curl, openssl, jq) shares its network and `make-certs` runs openssl in a container, so output is the same on every computer; `nginx/lessons/` holds every Lesson's starting and end config, put in place by `scripts/nginx-lesson.sh`; and `scripts/nginx-test.sh` checks each with `nginx -t` and `curl` in CI. The Lesson 4 title is written without code formatting, like every Lesson title.

### 10.45 Making Good Decisions

Subject: Leadership & Management. Topic Tags: People Management, Decision Making. Recommended Courses: Becoming a Manager. Order 4 in Leadership & Management, after the two starter Courses and Communicating Clearly.

Making decisions well and helping the team make them. The thread through the Course is **whether the café starts a weekend brunch menu**: Martin hands the decision to you, and it brings kitchen kit, staff hours, suppliers, strong opinions and no real data on demand. Smaller decisions run alongside: Kwame wants to **rewrite the ordering app rather than keep patching it**, Rosa argues against **changing the coffee bean supplier**, and Alex wants a quick yes to a **weekend social media campaign**. Ollie, the new roaster's sales rep, appears as a one-off person. Running Great Meetings, Lesson 5 owns deciding together in a meeting (consent, Fist to Five), and Building High-Performing Teams, Lesson 6 owns disagree and commit; this Course points to both.

1. **Why Decisions Get Stuck**: decisions stall or go wrong when you treat every one the same; first ask what kind of decision it is. Model: the Cynefin framework (Snowden & Boone, "A Leader's Framework for Decision Making", _Harvard Business Review_, 2007). Scenario: **Martin**.
2. **One-Way and Two-Way Doors**: decide easily reversible decisions quickly and close to the work, and save care for the ones you can't undo. Model: Type 1 and Type 2 decisions (Bezos, Amazon letter to shareholders, 2016). Scenario: **Alex**, Martin.
3. **Who Decides?**: agree who makes the call, who is consulted and who is told, before the arguing starts. Model: the Vroom–Yetton decision model (Vroom & Yetton, _Leadership and Decision-Making_, 1973) and DACI (Atlassian Team Playbook). Scenario: **Kwame**, Rosa.
4. **Framing the Real Question**: widen a narrow "whether or not" choice into the real question and more than two options. Model: WRAP, "widen your options" (Heath & Heath, _Decisive_, 2013). Scenario: **Rosa**, with Ollie.
5. **Getting Input Without Stalling**: collect people's views independently before discussing them, set a deadline, and say how input will be used. Model: the nominal group technique (Delbecq & Van de Ven, _Journal of Applied Behavioral Science_, 1971). Scenario: **Tomasz**, Mei, Alex.
6. **Deciding with Incomplete Information**: decide when you have enough, not everything, and turn big unknowns into small, cheap tests. Model: the 40–70 rule (Powell, _My American Journey_, 1995) and small experiments. Scenario: **Martin**.
7. **Spotting Bias**: notice the common traps (sunk cost, confirmation, optimism and anchoring) in yourself and others, and use a pre-mortem to surface them. Model: System 1 and System 2 (Kahneman, _Thinking, Fast and Slow_, 2011) and the pre-mortem (Klein, _Harvard Business Review_, 2007). Scenario: **Kwame**, Tomasz.
8. **Making the Call and Explaining It**: make the decision, say why, say what happens next, and close the loop with the people who disagreed. Model: fair process: engagement, explanation and expectation clarity (Kim & Mauborgne, _Harvard Business Review_, 1997). Scenario: **Rosa**.
9. **When a Decision Goes Wrong**: judge a decision by how it was made, not only by how it turned out; own it, learn and adjust. Model: "resulting" (Duke, _Thinking in Bets_, 2018). Scenario: **Alex**, Martin.
10. **Helping the Team Decide Well**: push decisions to the people closest to the work, say how much freedom each one has, and keep a decision log. Model: the continuum of leadership behaviour (Tannenbaum & Schmidt, _Harvard Business Review_, 1958). Scenario: **Tomasz**, Mei.

Cheatsheets: **Decision Canvas**, **Who-Decides (DACI) Template**, **Bias Checklist**.

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Scenes in Lessons 1 (Cynefin), 2 (one-way and two-way doors) and 3 (who decides) only. No HR Callouts.

### 10.46 Planning & Delivering Work

Subject: Leadership & Management. Topic Tags: Teamwork, Delivery. Recommended Courses: Becoming a Manager. Order 11 in Leadership & Management, after Building High-Performing Teams and Setting Direction.

Leading a piece of work from idea to done. The thread through the Course is **refitting the counter over one long weekend while the café is closed**: it must reopen on Tuesday morning. Nadia, who runs the joinery firm, and the espresso machine engineer appear as one-off people. Kwame moves the till and order screens to the new counter, Tomasz and Mei redo the opening routine and training, Alex announces the closure and the reopening, Rosa knows how the counter is really used, and Martin holds the budget. The Course is method-neutral: no Jira, no Scrum certification content; Lesson 1 compares plan-driven and agile ways of working. Becoming a Manager owns setting goals and prioritising, Leading Through Change owns helping people accept change, and Running Great Meetings, Lesson 7 owns running a retrospective; this Course points to each.

1. **What Makes Work a Project**: a project has a goal, an end and a team pulled together for it, and needs more planning than everyday work; plan-driven and agile approaches suit different projects. Model: the waterfall model as Royce described it (Royce, 1970) and the Agile Manifesto (2001). Scenario: **Martin**.
2. **Agreeing Why and What "Done" Means**: agree the goal, what's in and out of scope, and what "done" looks like, before anyone starts. Model: the iron triangle of scope, time and cost (Barnes, 1969). Scenario: **Martin**, Rosa.
3. **Breaking Work Down**: split the project into pieces small enough to own, estimate and finish. Model: the work breakdown structure (US Department of Defense and NASA, _DOD and NASA Guide: PERT/Cost Systems Design_, 1962). Scenario: **Kwame**, Tomasz.
4. **Estimating Honestly**: give ranges, not single numbers, and expect early estimates to be wrong. Model: the cone of uncertainty (Boehm, _Software Engineering Economics_, 1981; McConnell, _Software Estimation_, 2006), three-point estimates (PERT, 1958) and the planning fallacy (Kahneman & Tversky, 1979). Scenario: **Kwame**, with Nadia.
5. **Risks & Dependencies**: list what could go wrong and what you're waiting on, rate each, and decide what to do about the biggest. Model: likelihood × impact and the risk register (ISO 31000:2018, _Risk management: Guidelines_). Scenario: **Tomasz**, with the espresso machine engineer.
6. **A Plan People Can See**: show milestones and the critical path, so everyone knows what matters most and when. Model: the critical path method (Kelley & Walker, 1959) and the Gantt chart (Gantt, 1910s). Scenario: **Alex**, Martin.
7. **Tracking Progress Without Micromanaging**: make progress visible, check in on a rhythm and report status honestly. Model: visual management with a Kanban board (Anderson, _Kanban_, 2010). Scenario: **Mei**, Kwame.
8. **When Things Slip**: spot slippage early, choose what to trade (scope, time or cost), and tell people straight away. Model: Brooks's law (Brooks, _The Mythical Man-Month_, 1975) and the iron triangle. Scenario: **Kwame**, Martin.
9. **Landing It**: run the last stretch and the launch with a checklist, a go/no-go call and a clear handover into everyday work. Model: checklists (Gawande, _The Checklist Manifesto_, 2009). Scenario: **Rosa**, Tomasz, Mei.
10. **Looking Back: The Project Review**: compare what you planned with what happened, find why, and carry the lessons into the next project's plan. Model: the after-action review (US Army, 1970s; Darling, Parry & Moore, "Learning in the Thick of It", _Harvard Business Review_, 2005). Scenario: **Martin**, Kwame, Alex.

Cheatsheets: **One-Page Project Plan**, **Risk Log Template**, **Project Review Template**.

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Scenes in Lessons 2 (the iron triangle), 4 (the cone of uncertainty) and 6 (the critical path) only. No HR Callouts.

### 10.47 Communicating Clearly

Subject: Leadership & Management. Topic Tags: Communication. Recommended Courses: Becoming a Manager. Order 3 in Leadership & Management, after the two starter Courses.

Saying and writing things so people understand them and can act on them: messages, updates, instructions, team briefings and news when things go wrong. The thread through the Course is **the café's hygiene inspection in three weeks**: you brief the team, write the cleaning checklist, keep Martin updated and handle the walk-in fridge failing the day before. The inspector stays unnamed. Influencing & Stakeholder Management, Lesson 5 owns making a persuasive case and Lesson 9 owns presenting to senior people; this Course is about being understood, and Lesson 7 is about briefing your own team, so Lessons 2 and 7 link to them. Difficult Conversations owns emotional one-to-one conversations and giving bad news to one person; Lesson 9 here is about telling many people at once and links to it. Running Great Meetings, Lesson 10 owns meeting notes and actions; Lesson 4 links to it. Leading Through Change, Lesson 3 owns explaining the why of a change; Lesson 6 links to it.

1. **Why Messages Go Wrong**: messages fail because the sender knows things the reader doesn't; spot the gaps before you send. Model: the curse of knowledge (Heath & Heath, _Made to Stick_, 2007). Scenario: **Martin**, Mei.
2. **Point First**: lead with the answer, then group the reasons under it. Model: the Pyramid Principle (Minto, _The Minto Pyramid Principle_, 1987). Scenario: **Rosa**.
3. **Writing Plainly**: short, familiar words, short sentences and the active voice get read and followed. Model: plain English (GOV.UK style guide, Government Digital Service; Plain English Campaign). Scenario: **Mei**, Tomasz.
4. **Updates People Read**: a good update gives the bottom line first, then what's done, what's next and what you need. Model: BLUF, bottom line up front (US Army Regulation 25-50, _Preparing and Managing Correspondence_). Scenario: **Martin**.
5. **Picking the Channel**: rich channels (face to face, a call) suit hard or unclear messages; lean ones (chat, a note) suit simple ones. Model: Media Richness Theory (Daft & Lengel, "Organizational Information Requirements, Media Richness and Structural Design", _Management Science_, 1986). Scenario: **Tomasz**, Alex.
6. **Telling It as a Story**: simple, concrete stories make a message stick far better than rules and abstractions. Model: SUCCESs: simple, unexpected, concrete, credible, emotional, stories (Heath & Heath, _Made to Stick_, 2007). Scenario: **Alex**.
7. **Talking to the Team**: a short briefing works when it contrasts where we are with where we're going and ends with a clear ask. Model: "what is" and "what could be" (Duarte, _Resonate_, 2010). Scenario: **Rosa**, Kwame, Tomasz, Mei, Alex.
8. **Checking It Landed**: sending isn't the same as being understood; close the loop. Model: closed-loop communication and read-back (Crew Resource Management; Helmreich, Merritt & Wilhelm, "The Evolution of Crew Resource Management Training", 1999). Scenario: **Kwame**.
9. **Communicating When Things Go Wrong**: in a crisis, be first, be right and be credible: say what you know, what you don't and when you'll update. Model: Crisis and Emergency Risk Communication (CERC; US Centers for Disease Control and Prevention, 2014). Scenario: **Martin**, Rosa.
10. **Making Clear Communication a Team Habit**: clear communication lasts when the whole team works in the open and helps each other write well. Model: working out loud (Stepper, _Working Out Loud_, 2015). Scenario: **Kwame**, Mei.

Cheatsheets: **Point-First Template**, **Status Update Template**, **Channel Chooser**.

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Scenes in Lessons 1 (the curse of knowledge), 2 (the pyramid) and 3 (plain English) only. No HR Callouts.

### 10.48 Setting Direction

Subject: Leadership & Management. Topic Tags: Strategy (new), Teamwork. Recommended Courses: Making Good Decisions, Building High-Performing Teams, so the Subject page shows the Suggested Paths Becoming a Manager → Making Good Decisions → Setting Direction and Becoming a Manager → Building High-Performing Teams → Setting Direction. Order 10 in Leadership & Management, straight after Building High-Performing Teams.

Deciding where the team is going and why: vision, diagnosing the challenge, strategy as choice, trade-offs, goals (OKRs), briefing intent and changing course. The thread through the Course is **a chain coffee shop opening down the road**: Martin asks you to set the café's direction for the next year. The chain and its staff stay unnamed. The diagnosis the Course arrives at is that the chain will win on price and speed with people in a hurry, and the café's crux is **the morning rush**: its busiest, most valuable hours, where the queue is slowest and regulars are most tempted to switch. The direction is to be **the neighbourhood's morning café for regulars**: great coffee, people who know your name, and no long wait, helped by ordering ahead on the app. The café won't match the chain's prices, and evening events and delivery wait. Three months in, two key results are behind, and later a large office nearby moves out, which changes the diagnosis. Building High-Performing Teams, Lesson 8 owns a shared team purpose (Lesson 2 here is about where the café is going); Becoming a Manager, Lesson 7 owns individual goals and expectations (Lesson 6 here is about team goals); Planning & Delivering Work owns turning a piece of work into a plan (Lesson 1 links to it); and Leading Through Change owns rolling out a change to people (Lesson 10 links to it).

1. **Direction Before Plans**: a plan lists activities; direction says where you're going and why. Teams drift without it. Model: "A Plan Is Not a Strategy" (Roger Martin, _Harvard Business Review_, 2022). Scenario: **Martin**, who asks for "a plan for next year".
2. **A Vision People Can Picture**: a vision is a vivid picture of a future people want to help build, not a slogan. Model: core ideology and envisioned future (Collins & Porras, "Building Your Company's Vision", _Harvard Business Review_, 1996). Scenario: **Rosa**, Martin.
3. **Diagnosing the Challenge**: good strategy starts with an honest diagnosis of the crux, then a guiding policy and actions that fit together. Model: the strategy kernel (Rumelt, _Good Strategy Bad Strategy_, 2011). Scenario: **Kwame**, **Tomasz**: the app orders and the morning queue.
4. **Strategy Is Choosing**: strategy is a set of choices about where to play and how to win. Model: where to play and how to win (Lafley & Martin, _Playing to Win_, 2013). Scenario: **Martin**, Alex: compete on price, on coffee or on community?
5. **Saying What You Won't Do**: a strategy without trade-offs isn't one; say what you'll stop or never start. Model: trade-offs (Porter, "What Is Strategy?", _Harvard Business Review_, 1996). Scenario: **Alex**, Kwame: Alex's evening events and Kwame's delivery idea.
6. **Turning Direction into Goals**: objectives say what matters; a few measurable key results say how you'll know. Model: OKRs (Doerr, _Measure What Matters_, 2018, from Grove, _High Output Management_, 1983). Scenario: **Kwame**, Mei: goals for the next three months.
7. **Involving the Team**: pass draft goals back and forth with the people who'll do the work until they fit. Model: catchball (Akao, _Hoshin Kanri: Policy Deployment for Successful TQM_, 1991). Scenario: **Rosa**, Tomasz, Mei.
8. **Briefing Intent**: brief the what and the why, not every how, so people can make good calls without you. Model: commander's intent (Bungay, _The Art of Action_, 2011). Scenario: **Tomasz**, who has to make a call on a Saturday with nobody to ask.
9. **Checking You're on Course**: plans drift through gaps in knowledge, alignment and effects; check in lightly and often. Model: the three gaps (Bungay, _The Art of Action_, 2011). Scenario: **Martin**, Kwame: three months in, two key results are behind.
10. **When the World Changes**: some strategy is planned and some emerges; notice when the diagnosis has changed and change course openly. Model: deliberate and emergent strategy (Mintzberg & Waters, "Of Strategies, Deliberate and Emergent", _Strategic Management Journal_, 1985). Scenario: **Alex**, Martin: a large office nearby moves out and the morning trade drops.

Cheatsheets: **Strategy on a Page** (Lessons 2, 3, 4, 5, 8), **OKR Template** (Lessons 6, 7, 9), **Strategy Kernel Checklist** (Lessons 3, 4, 5, 10).

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Scenes in Lessons 1 (a plan is not a strategy), 2 (core ideology and envisioned future) and 3 (the strategy kernel) only. No HR Callouts.

### 10.49 Money & Metrics for Managers

Subject: Leadership & Management. Topic Tags: Business, Decision Making. Recommended Courses: Planning & Delivering Work, so its Suggested Path is Becoming a Manager → Planning & Delivering Work → Money & Metrics for Managers. Order 12 in Leadership & Management, after Planning & Delivering Work.

Understanding how the business makes money, reading a P&L, costs and margins, owning a budget, making a business case, choosing metrics that don't backfire, and showing and sharing numbers honestly. The thread through the Course is **the café's profits dipping**: the café is busier than ever but making less money, so Martin shares the books with you for the first time and hands you the café's budget for staff costs. Kwame wants a second espresso machine and Alex is judged on follower count. The café's accountant stays unnamed. Every Lesson uses the same café numbers: last quarter's sales of £120,000 against £114,000 of costs, so £6,000 of profit (down from £11,000 a year earlier), and a flat white that sells for £3.40 and costs 80p to make. Planning & Delivering Work owns a project's budget (the counter refit), so Lesson 4 is about the running budget and links to it. Influencing & Stakeholder Management, Lesson 5 owns making a persuasive case, so Lesson 5 is about the numbers inside a business case and links to it. Making Good Decisions owns how to decide; Lessons 5 and 8 link to it. Communicating Clearly, Lesson 4 owns writing updates; Lesson 9 is about showing numbers and links to it.

1. **How the Café Makes Money**: every team's work shows up in how the business makes money; see the whole model first. Model: the Business Model Canvas (Osterwalder & Pigneur, _Business Model Generation_, 2010). Scenario: **Martin**.
2. **Reading a Profit and Loss**: a P&L shows revenue, costs and profit for a period; profit is not the same as cash. Model: financial literacy for managers (Berman & Knight, _Financial Intelligence_, 2006). Scenario: **Martin**, Rosa.
3. **Costs, Margins and Break-Even**: know which costs move with sales and which don't, what each sale contributes, and when you break even. Model: contribution margin and break-even (Berman & Knight, _Financial Intelligence_, 2006). Scenario: **Rosa**, Tomasz.
4. **Owning a Budget**: a budget is a plan in money; compare it with actuals early and explain the gaps. Model: budget vs actual and variance analysis (CIMA, _Official Terminology_, 2005). Scenario: **Martin**, **Tomasz**.
5. **Making a Business Case**: set out the options, including doing nothing, with honest costs, benefits, payback, assumptions and risks. Model: the five-case model, simplified (HM Treasury, _The Green Book_, 2022). Scenario: **Kwame**.
6. **Choosing Metrics That Matter**: a few balanced metrics, leading and lagging, each tied to a decision it informs. Model: the Balanced Scorecard (Kaplan & Norton, "The Balanced Scorecard: Measures That Drive Performance", _Harvard Business Review_, 1992). Scenario: **Mei**, Martin.
7. **When Metrics Backfire**: when a measure becomes a target, it stops being a good measure. Model: Goodhart's law (Goodhart, 1975; Muller, _The Tyranny of Metrics_, 2018). Scenario: **Alex**.
8. **Signal or Noise?**: every number varies; react to signals, not to normal ups and downs. Model: understanding variation and process behaviour charts (Wheeler, _Understanding Variation_, 1993). Scenario: **Martin**, Kwame.
9. **Showing the Numbers Honestly**: pick the chart that fits the message, lead with what it means, and never mislead. Model: data storytelling (Knaflic, _Storytelling with Data_, 2015). Scenario: **Martin**, Alex.
10. **Talking Money with the Team**: people make better calls when they understand the numbers they affect. Model: open-book management (Stack, _The Great Game of Business_, 1992). Scenario: **Rosa**, **Kwame**, **Tomasz**, **Mei**, **Alex**.

Cheatsheets: **P&L at a Glance** (Lessons 1–4), **Business Case Template** (Lesson 5), **Metric Health Check** (Lessons 6–9).

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Scenes in Lessons 1 (the Business Model Canvas), 2 (the profit and loss statement) and 3 (break-even) only. No HR Callouts.

### 10.50 Leading Leaders

Subject: Leadership & Management. Topic Tags: People Management, Career Development. Recommended Courses: Becoming a Manager, Mentoring & Growing People. Order 16 in Leadership & Management, the last Course in the Subject's learning path.

Going from leading a team to leading the people who lead teams: helping a new lead start well, handing over whole areas, 1:1s with leads, skip-levels, staying close without micromanaging, supporting a struggling lead, keeping two teams aligned and growing a successor. The thread through the Course is **Martin opening a second café across town**: Rosa becomes its lead, Tomasz becomes shift lead at the first café, and you lead them both. The Learner has been team lead for about two years. Femi (he/him), a barista at the second café, appears as a one-off person. Becoming a Manager owns your own first 90 days (Lesson 2), 1:1s (Lesson 3), delegating tasks (Lesson 6) and coaching conversations (Lesson 9); Lessons 2, 3, 4 and 7 here are about doing these for leads and link to them. Mentoring & Growing People, Lesson 8 owns sponsorship, and Lesson 9 here links to it. Managing Performance owns formal improvement plans, and Lesson 7 here is about supporting a lead and links to it. Hiring & Onboarding owns recruiting; the second café's team is already in place.

1. **From Team Lead to Leader of Leads**: leading leads needs new skills, a new use of time and new values; what made you a good lead can now get in the way. Model: the Leadership Pipeline (Charan, Drotter & Noel, _The Leadership Pipeline_, 2001). Scenario: **Martin**.
2. **Helping a New Lead Start Well**: a new lead's first 90 days set the pattern; help them learn, secure early wins and agree expectations. Model: the first 90 days (Watkins, _The First 90 Days_, 2003). Scenario: **Rosa**.
3. **Handing Over a Whole Area**: hand over outcomes and decisions, not tasks, and move people up from "tell me what to do" to "I intend to". Model: leader-leader and the ladder of intent (Marquet, _Turn the Ship Around!_, 2012). Scenario: **Tomasz**.
4. **One-to-Ones with Leads**: 1:1s with a lead are about their team and their leverage, not your task list. Model: managerial leverage (Grove, _High Output Management_, 1983). Scenario: **Rosa**.
5. **Skip-Levels Without Undermining**: talking with your leads' people keeps you in touch, as long as you don't go around the lead. Model: skip-level meetings (Fournier, _The Manager's Path_, 2017). Scenario: **Femi**, Rosa.
6. **Staying Close Without Micromanaging**: go and see the work to learn, not to inspect; step in only when it's needed. Model: go and see, _genchi genbutsu_ (Ohno, _Toyota Production System_, 1988). Scenario: **Tomasz**, Mei.
7. **When a Lead Is Struggling**: match your support to the lead's competence and commitment for the task, without taking over. Model: Situational Leadership II (Blanchard, Zigarmi & Zigarmi, _Leadership and the One Minute Manager_, 1985). Scenario: **Rosa**.
8. **Two Teams, One Café**: agree what must be the same everywhere and leave the rest to each team. Model: aligned autonomy (Kniberg, "Spotify Engineering Culture", 2014). Scenario: **Rosa**, Tomasz, Kwame.
9. **Growing Your Successor**: plan for who could step into key roles, including yours, and grow them openly and fairly. Model: succession planning (Rothwell, _Effective Succession Planning_, 2010). Scenario: **Tomasz**, Martin.
10. **Leading Yourself at the Next Level**: habits that got you here may hold you back now; ask for feedback and keep growing. Model: "what got you here won't get you there" (Goldsmith, _What Got You Here Won't Get You There_, 2007). Scenario: **Martin**, Rosa.

Cheatsheets: **Area Handover Canvas** (Lessons 2, 3 and 8), **Skip-Level Guide** (Lessons 5 and 6), **Leading-Leads 1:1 Template** (Lessons 4, 7, 9 and 10).

Hands-on: one Scenario Challenge per Lesson with the existing Learn Café team, where the Learner is their manager, plus `place`, `connect` or `order` Challenges where they fit. No Terminal Labs, no code, no Cloud Lessons. Scenes in Lessons 1 (the Leadership Pipeline), 2 (the first 90 days) and 3 (the ladder of intent) only. No HR Callouts. Each Lesson names the model it teaches and where it comes from.

### 10.51 How LLMs Work

Subject: Development Fundamentals. Topic Tags: AI (new). Recommended Courses: none, so it starts both AI Suggested Paths (How LLMs Work → Building with LLMs → Retrieval-Augmented Generation (RAG) and How LLMs Work → Building with LLMs → AI Agents & Tool Use). Order 17 in Development Fundamentals. Released as soon as it is complete ([ADR 0023](../architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)).

What a Large Language Model actually is and does, so the other AI Courses make sense: tokens, next-token prediction, sampling and temperature, context windows, embeddings, how models are trained, why they hallucinate, choosing a model, and choosing between prompting, retrieval and fine-tuning. The thread is **the Learn Café deciding whether an "Ask the Café" assistant in its ordering app is a good idea**, and learning how the thing works before building it. Data Structures & Algorithms owns vectors as data and search complexity; Lesson 6 explains embeddings and links to it rather than teaching algorithms. Building with LLMs owns calling a model from code and writing prompts; Lessons 1 and 10 link forward to it. Retrieval-Augmented Generation (RAG) owns retrieval; Lessons 8 and 10 name it as a fix and link to it.

1. What Is a Large Language Model?
2. Tokens & Tokenisation
3. Predicting the Next Token (Scene: a sentence about the menu growing one token at a time, with probability bars for the candidates)
4. Temperature & Sampling
5. Context Windows (Scene: the window filling with the system prompt, messages and documents, with the oldest falling out)
6. Embeddings & Meaning (Scene: menu items as points in space, with drinks, cakes and allergens forming clusters)
7. How Models Are Trained
8. Why Models Hallucinate
9. Choosing a Model: Size, Speed & Cost
10. Prompting, Retrieval or Fine-Tuning?

Cheatsheets: **LLM Terms at a Glance**, **Choosing a Model Checklist**.

Hands-on: every Lesson has Terminal Labs against `learn-llm-practice` (§10.1), where the **Practice Model** is first built. The Labs show its tokens, next-token probabilities, seeded sampling at different temperatures, a context window filling up, embeddings and cosine similarity, a toy model trained by counting, an authored hallucination about allergens, a model price list and a cost estimate, with commands such as `python -m cafe ask`, `python -m cafe tokens`, `python -m cafe next`, `python -m cafe generate`, `python -m cafe embed`, `pytest` and `git`. Standard library plus `pytest` only (no `tiktoken`, no vector database). No Cloud Lessons; no Lesson needs an account, an API key or payment. Scenes in Lessons 3, 5 and 6 only. Vendors named only, never taught.

### 10.52 Building with LLMs

Subject: Development Fundamentals. Topic Tags: AI, APIs. Recommended Courses: How LLMs Work, so the Subject page shows the Suggested Path How LLMs Work → Building with LLMs, branching to RAG and to AI Agents & Tool Use. Order 18 in Development Fundamentals. Released as soon as it is complete.

Calling a model from code and making it dependable. The thread through the Course is **building the first version of the Learn Café's "Ask the Café" assistant**, which answers customers' questions about the menu, allergens and opening hours, and turns a message such as "two oat flat whites and a muffin" into an order for the till.

1. **Your First Model Call**: the shape of a chat request (model, messages with roles, and settings such as `temperature` and `max_tokens`); calling the Practice Model from Python; reading the reply, `finish_reason` and `usage`; API keys belong in environment variables.
2. **Anatomy of a Prompt**: instructions, context, input and output format; delimiters keep a customer's message apart from instructions (prompt injection is introduced and linked to Secure Coding); a vague prompt rewritten into a clear one, and the replies compared.
3. **System Prompts & Examples**: system and user messages; a system prompt with the café's tone and rules; few-shot examples steer the labels `classify` gives; a system prompt is guidance, not a security boundary.
4. **Structured Output**: asking for JSON in words fails; JSON mode and JSON Schema (`response_format`) as chat APIs offer them; a free-text order turned into an order object the till prices.
5. **Validating What Comes Back**: model output is untrusted input; a schema checks shape, not truth; validating the order against the menu in Python, one repair attempt with the problems fed back, then a fallback to the counter.
6. **Tool Calling**: a tool's name, description and input schema; the round trip (the model asks, the code runs the tool, the result goes back); a `menu_price` tool so the assistant stops guessing prices; tool errors. Scene: the tool-calling round trip.
7. **Streaming Responses**: time to first token against time to the whole answer; reading a stream chunk by chunk and joining it up; a stream the customer stops and one that is cut off part-way.
8. **Errors, Retries & Rate Limits**: rate limits (429 and `Retry-After`), server errors, overload, timeouts and refusals; which errors are worth retrying; exponential backoff with full jitter and a timeout; a fallback so the till keeps working.
9. **Tokens, Cost & Caching**: token usage turned into the cost of a request and of a day (with example prices, not a real provider's); prompt caching (keep the stable prefix first) and response caching, and when each helps; trimming prompts and history.
10. **Your First Evals**: an eval as a set of cases with expected behaviour, and how it differs from a unit test; eval cases with simple scoring checks for orders; evals run before and after a teammate's prompt change, the scores compared, and the change reverted.

Cheatsheets: **Prompt Patterns** (Lessons 2–4) and **Production LLM Call Checklist** (Lessons 5 and 7–10).

Hands-on: every Lesson has Terminal Labs against `learn-llmapp-practice` (§10.1), a Python 3 "Ask the Café" assistant that talks to the Practice Model, with a tag for each Lesson's start and end. Terminal Labs run `python -m cafe ask`, `classify`, `order`, `chat`, `tokens`, `cost` and `evals`, `python -m practice_model`, `pytest` and `git`, and show the Practice Model's real output. Standard library plus pinned `pytest` only. No Lesson needs an account, an API key or payment; Lesson 1 shows how to point the same code at a real OpenAI-compatible endpoint, such as a local model, as an optional extra. Vendors are named, never taught. A Scene in Lesson 6 only. No Cloud Lessons.

Keeping clear of other Courses: HTTP & curl and API Design own HTTP methods, status codes and headers, and Lessons 1 and 8 link to them. Test-Driven Development owns `pytest` and test doubles; Lesson 10 explains how evals differ from unit tests and links to it. Concurrency & Async owns async code; Lesson 7 uses streaming without teaching it. How LLMs Work owns tokens, sampling and context windows; Lessons here point back to it rather than re-explain them. Secure Coding owns injection; Lessons 2 and 3 link to it.

### 10.53 Retrieval-Augmented Generation (RAG)

Subject: Development Fundamentals. Topic Tags: AI. Recommended Courses: Building with LLMs, so the Subject page shows the Suggested Path How LLMs Work → Building with LLMs → Retrieval-Augmented Generation (RAG). Order 19 in Development Fundamentals. Released as soon as it is complete ([ADR 0023](../architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)).

Giving a model the right facts at the right time. The thread is **Ask the Café**, the Learn Café's assistant, answering menu and allergen questions from the café's own documents (the menu, the allergen sheet, the FAQ and staff-only supplier notes), where a wrong answer really matters: from 1 December the chocolate brownie is made with hazelnuts.

1. **Why Retrieval?**: a model doesn't know private, recent or specific facts; putting them in the prompt grounds the answer; pasting everything in doesn't fit, costs money, loses facts in the middle and leaks; retrieve first, then generate; long context, RAG or fine-tuning.
2. **Chunking Documents**: fixed-size, overlapping and heading-based chunks, and how chunk size changes what is found; fixed chunks cut "Chocolate brownie" away from "hazelnuts".
3. **Embeddings & Vector Search**: searching embeddings with cosine similarity and top-k, a vector index built by hand, exact against approximate search. Scene.
4. **Building the Retrieval Pipeline**: the ingest steps (load, chunk, embed, store) and the query steps (embed, search, prompt, answer), metadata on every chunk, and the same embedding model on both sides. Scene.
5. **Prompting with Retrieved Context**: clear delimiters, "answer only from the context" with an exact "I don't know", a token budget, and retrieved text as data, not instructions.
6. **Citing Sources**: citations by chunk id, checked in code (every cited chunk exists and supports the sentence), Sources shown to customers and staff, and what the check misses.
7. **Hybrid Search & Re-Ranking**: BM25 keyword search and where it beats vector search, reciprocal rank fusion, and re-ranking the top results.
8. **Measuring Retrieval Quality**: a labelled question set, recall@k, precision@k and mean reciprocal rank worked by hand, comparing chunking and search choices fairly, and a quality gate in the tests.
9. **Evaluating Answers**: faithfulness and relevance, an LLM-as-judge and where judges go wrong, and a regression set of answers run by the tests.
10. **Keeping the Index Fresh**: content hashes so only changed documents are re-embedded, removing stale chunks, re-embedding everything for a new embedding model, and keeping permissions on chunks.

Cheatsheets: **RAG Pipeline at a Glance** (Lessons 1–6: the ingest and query steps as one diagram, chunking, vector search, a grounded prompt and citations), **RAG Debugging Checklist** (Lessons 2, 3, 5 and 7–10: chunking, retrieval and recall@k, hybrid and re-ranking, the prompt, faithfulness and freshness, in that order).

Hands-on: every Lesson has Terminal Labs against `learn-rag-practice` (§10.1), showing **Practice Model** output (ADR 0023), with `python -m cafe ingest`, `search`, `prompt`, `ask` and `evals`, `pytest` and `git`. Standard library plus `pytest` only: the Learner builds the vector index by hand, with no vector database. No Lesson needs an account, API key or payment, and no Cloud Lessons. Scenes in Lessons 3 and 4 only. Vector databases, search engines and hosted re-rankers are named only, never taught. Challenges: `order` in Lessons 1, 4 and 10, `place` in Lessons 2, 5, 7 and 9, `connect` in Lessons 3, 6 and 8.

Keeping clear of other Courses: How LLMs Work, Lesson 6 owns what embeddings are, and Lesson 3 here focuses on searching them. Building with LLMs, Lesson 10 owns eval basics; Lessons 8 and 9 here are the RAG-specific part. Databases & Data Modelling owns indexes in general and Data Structures & Algorithms owns search complexity; Lessons 3 and 7 link to them.

### 10.54 AI Agents & Tool Use

Subject: Development Fundamentals. Topic Tags: AI, Architecture, Security. Recommended Courses: Building with LLMs, so the Subject page shows the Suggested Path How LLMs Work → Building with LLMs → AI Agents & Tool Use. Order 20 in Development Fundamentals. Released as soon as it is complete.

Letting a model take actions safely: what makes an agent, the agent loop, designing tools, the Model Context Protocol (MCP), planning, memory and state, guardrails and human approval, prompt injection and permissions, tracing agent runs, and when not to use an agent at all. The thread is **the "Ask the Café" assistant becoming an agent** that takes orders, checks stock and books tables, and must never issue a refund without a person saying yes. Building with LLMs, Lesson 6 owns tool calling basics; Lesson 3 here links to it and focuses on tool design. Secure Coding owns injection and least privilege in general; Lesson 8 here is only about prompt injection and links to it. Observability owns traces and spans; Lesson 9 here applies them to agent runs and links to it. Building with LLMs, Lesson 10 owns eval basics; Lesson 9 links to it for evaluating agent runs.

1. What Makes an Agent?
2. The Agent Loop (Scene)
3. Designing Good Tools
4. The Model Context Protocol (MCP) (Scene)
5. Planning & Breaking Down Tasks
6. Memory & State
7. Guardrails & Human Approval
8. Prompt Injection & Permissions
9. Tracing & Debugging Agents
10. When Not to Use an Agent

Cheatsheets: **Agent Design Checklist**, **Agent Security Checklist**.

Hands-on: every Lesson has Terminal Labs against `learn-agents-practice` (§10.1), a Python 3 café agent that talks to a copy of the Practice Model and to a small café MCP server, with commands such as `python -m cafe agent`, `python -m cafe trace`, `python -m cafe mcp`, `pytest` and `git`. Standard library plus `pytest` and the official MCP Python SDK (pinned, [ADR 0020](../architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)). No Cloud Lessons. Scenes in Lessons 2 and 4 only. Vendors named only, never taught.

### 10.55 LangGraph

Subject: Technology. Topic Tags: AI, Architecture. Recommended Courses: AI Agents & Tool Use, which is in Development Fundamentals, so the Technology page shows the Suggested Path How LLMs Work → Building with LLMs → AI Agents & Tool Use → LangGraph. Order 18 in Technology. Released as soon as it is complete ([ADR 0024](../architectural-decision-record/0024-langgraph-taught-with-the-practice-model.md)).

Installing, setting up and using LangGraph in Python: graphs, state and reducers, branches and loops, tools, checkpoints and threads, human approval, time travel, long-term memory, streaming, parallel work, subgraphs and teams of agents, recovery, the Functional API, testing, the CLI and local server, and what changes for production. The thread is **rebuilding the "Ask the Café" agent in LangGraph**; it must never give a refund without a person's approval. AI Agents & Tool Use owns what an agent is, tool design, guardrails and prompt injection; this Course links to it and doesn't teach them again. API Design owns idempotency, and Building with LLMs owns evals.

1. What Is LangGraph?
2. State & Reducers (Scene)
3. Branching & Loops
4. Models, Messages & Tools
5. Checkpoints & Threads (Scene)
6. Human Approval
7. Time Travel
8. Long-Term Memory
9. Streaming
10. Running Work in Parallel
11. Subgraphs & Multi-Agent Teams (Scene)
12. Retries, Timeouts & Recovery
13. The Functional API
14. Testing Graphs
15. The CLI & Local Server
16. Getting Ready for Production

Cheatsheets: **LangGraph Essentials**, **Persistence & Human Approval**, **CLI & Local Server**.

Hands-on: every Lesson has Terminal Labs against `learn-langgraph-practice` (§10.1), with commands such as `python -m cafe chat`, `python -m cafe approve`, `langgraph dev`, `pytest` and `git`. No AI provider, account or API key is needed for any Lesson. Python only: the JavaScript version is mentioned once. LangSmith and Studio are short optional notes in Lessons 15 and 16. No Cloud Lessons: production is explained, not deployed. Not included: the rest of LangChain, Deep Agents, building frontends, and beta features. Scenes in Lessons 2, 5 and 11 only.

## 11. Accessibility

WCAG 2.2 Level AA is a **release-blocking requirement for the whole site** — every page, component, Scene, Challenge, Quiz, Read Aloud control, Cheatsheet web page and PDF ([ADR 0012](../architectural-decision-record/0012-wcag-2-2-aa-is-release-blocking.md)).

### 11.1 Specific requirements

- `lang="en-GB"` on every page and PDF.
- **Scenes**: Hotspots mirrored as focusable HTML buttons over the canvas, ≥ 24×24 px (2.5.8); per-Step text description announced on Step change; orbit has keyboard and button equivalents; nothing sticky or fixed (header, Back/Next bar, footer or Notes window) ever obscures the focused element (2.4.11), kept clear by `scroll-padding`; static fallback without WebGL.
- **Challenges**: non-dragging pointer alternative (2.5.7), full keyboard operation, live-region announcements (e.g. "Pod 2 placed on Node A").
- **Quiz**: right/wrong never by colour alone (1.4.1); results via live region (4.1.3); no timer.
- **Motion**: nothing flashes more than 3 times per second (2.3.1); `prefers-reduced-motion` honoured throughout.
- **Read Aloud**: never auto-starts before interaction; always stoppable (1.4.2); highlight meets contrast (1.4.3, 1.4.11).
- **Welcome screen**: checkbox group semantics, Escape to skip.
- **Reflow** at 320 px and 400% zoom; usable in forced-colours (Windows high-contrast) mode.
- **PDFs**: tagged, with outline, alt text and reading order; the HTML Cheatsheet is the conforming alternative and is linked beside every PDF.

### 11.2 Verification

1. **CI**: axe on every page via Playwright, failing on any violation; keyboard-only E2E tests for Quiz, Challenges, Step navigation and the welcome screen; veraPDF PDF/UA check on Cheatsheet PDFs as a **warning**.
2. **Manual checklist** (`docs/accessibility-checklist.md`) before each release: VoiceOver (macOS and iOS), NVDA (Windows), keyboard only, 200%/400% zoom and 320 px reflow, forced colours, reduced motion.
3. **PR template** with an accessibility checklist section.
4. **Accessibility statement** at `/accessibility`: conformance target, known limitations (including PDF tagging), and how to report issues via https://github.com/adrianeyre/learn/issues.

## 12. Other non-functional requirements

| Area           | Requirement                                                                                                                                                                                                                                                                                                                              |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Responsiveness | Mobile-first; works from 320 px width                                                                                                                                                                                                                                                                                                    |
| Browsers       | Last 2 versions of Chrome, Edge, Firefox, Safari (desktop, iOS, Android)                                                                                                                                                                                                                                                                 |
| Performance    | Lighthouse Performance ≥ 90 on Course pages; Scenes lazy-loaded; one WebGL canvas per page; GLB ≤ ~2 MB                                                                                                                                                                                                                                  |
| SEO / sharing  | Per-page title, description and canonical URL; sitemap and `robots.txt`; Open Graph and X/Twitter cards with an image per Course and per Lesson; JSON-LD structured data (WebSite, EducationalOrganization, Course, LearningResource, BreadcrumbList); favicons, app icons and a web app manifest for every platform; Lighthouse SEO 100 |
| Privacy        | The site sets no cookies, has no analytics and holds no personal data. No third-party requests at runtime except two the Learner asks for: Read Aloud's voice downloads from Hugging Face (ADR 0016) and YouTube's player after pressing play on a video (ADR 0026)                                                                      |
| Language       | English only (`en-GB`)                                                                                                                                                                                                                                                                                                                   |

## 13. Technical overview

See ADRs for rationale.

- **Hosting**: GitHub Pages, custom domain, GitHub Actions ([ADR 0001](../architectural-decision-record/0001-static-site-on-github-pages.md)).
- **Language & UI**: TypeScript throughout; all UI components in React. Astro (static output) as the build/routing layer, hydrating React islands for Scenes, Challenges, Quizzes, Read Aloud and Learning Preferences; React Three Fiber for 3D ([ADR 0002](../architectural-decision-record/0002-astro-with-react-islands-and-react-three-fiber.md)).
- **Progress**: versioned localStorage ([ADR 0003](../architectural-decision-record/0003-progress-stored-in-browser-only.md)).
- **Content**: MDX + Question Pool data files with build-time schema validation ([ADR 0004](../architectural-decision-record/0004-content-as-files-with-build-time-validation.md)).
- **Scenes**: code-built, GLB as exception ([ADR 0005](../architectural-decision-record/0005-code-built-scenes-with-glb-as-exception.md)); Steps advanced by buttons ([ADR 0006](../architectural-decision-record/0006-steps-advanced-by-buttons-not-scroll.md)).
- **Quiz**: randomisation rules ([ADR 0007](../architectural-decision-record/0007-quiz-randomisation.md)).
- **Kubernetes structure**: two Courses, provider CLIs ([ADR 0008](../architectural-decision-record/0008-kubernetes-as-two-courses-using-provider-clis.md)).
- **Cheatsheets**: MDX rendered to tagged PDF at build via Playwright/Chromium ([ADR 0009](../architectural-decision-record/0009-cheatsheet-pdfs-generated-at-build-time.md)).
- **Read Aloud**: Piper neural voices on the device ([ADR 0016](../architectural-decision-record/0016-read-aloud-speaks-in-piper-neural-voices.md)), falling back to the Web Speech API ([ADR 0010](../architectural-decision-record/0010-read-aloud-uses-web-speech-api.md)).
- **Learning Preference**: emphasis only ([ADR 0011](../architectural-decision-record/0011-learning-preference-changes-emphasis-only.md)).
- **Accessibility**: WCAG 2.2 AA release-blocking ([ADR 0012](../architectural-decision-record/0012-wcag-2-2-aa-is-release-blocking.md)).
- **URLs**: flat Course URLs independent of Subject ([ADR 0014](../architectural-decision-record/0014-flat-course-urls-independent-of-subject.md)).
- **Versions**: always latest stable — Node.js latest LTS, pnpm via `packageManager`, latest npm packages and GitHub Actions (SHA-pinned), Dependabot weekly, 3-day minimum release age ([ADR 0013](../architectural-decision-record/0013-always-on-latest-stable-versions.md)). At time of writing: Node 26.14.0, pnpm 12.26.0, TypeScript 7.0.2, React 19.3.1, Astro 7.4.14, @react-three/fiber 9.8.2, three 0.187.0.
- **Tooling**: pnpm; Vitest (unit: shuffle, scoring, Progress, content schemas, Challenge logic); Playwright (E2E incl. keyboard-only, Cheatsheet PDF generation); axe; veraPDF; Lighthouse CI.

### 13.1 Build-time content validation

The build fails if any of the following are true:

- A Course does not belong to exactly one known Subject.
- A Lesson or Cheatsheet lacks a Last Verified date (or, where it contains commands or code, tool versions).
- A Question Pool has fewer than 8 Questions.
- A Question does not have 3–4 Options with exactly one correct.
- A Lesson lacks a Challenge or Key Points (3–5).
- A Lesson in a Subject with `terminalLabs: required` lacks a Terminal Lab, or a Leadership & Management Lesson lacks a Scenario.
- A Scenario has an unreachable node, a loop, a path with no ending, a decision without a `best` Option or with fewer than 2 or more than 4 Options, or a path more than 5 decisions deep.
- A Lesson with `hrCallout: true` lacks an HR Callout.
- A code block lacks a caption.
- A Cloud Lesson lacks a Cost Callout or Clean-up Step.
- A Cheatsheet PDF exceeds 2 pages.
- A Scene lacks a static fallback image or per-Step descriptions.

## 14. Hosting and deployment

- Push to `main` → GitHub Actions builds, tests and deploys to GitHub Pages.
- Pull requests run build, unit, E2E, accessibility and Lighthouse checks (no preview deploys).
- `public/CNAME` contains `learn.adrianeyre.co.uk`; HTTPS enforced.
- DNS: `CNAME` record `learn` → `adrianeyre.github.io`.
- Site is served from `/`, so renaming the repository to `learn` does not affect URLs.

## 15. Repository and documentation

- All references point to https://github.com/adrianeyre/learn (this repo will be renamed to it at the end of development).
- `README.md`: overview, local development, deployment.
- `CONTRIBUTING.md`: authoring a Course, Lesson, Scene, Challenge, Preference Block, Question Pool and Cheatsheet, with a template Lesson; plain-English guidance.
- `GLOSSARY.md`: domain language.
- `docs/accessibility-checklist.md`: manual release checklist.
- `.github/pull_request_template.md`: includes accessibility checks.
- Licences: code **MIT**; Course content and Cheatsheets **CC BY-NC-SA 4.0**.

## 16. Acceptance criteria

### 16.1 Platform (with the first Course, Docker)

1. Any Lesson can be opened directly from the Course page or by URL, with no locks.
2. Repeated Attempts of the same Quiz present Options in differing positions and differing Question selections/orders; pinned-last Options remain last.
3. Each answer shows immediate right/wrong feedback (icon + text) with an Explanation.
4. Passing a Lesson Quiz (≥ 70%) marks the Lesson complete, persisted across reloads.
5. Course Quiz draws 15 Questions spread across all Lessons and is available at any time.
6. Star Rating, Streaks, Badges, points and confetti/shake work; sound is off by default and its toggle persists.
7. Every Lesson has a working Challenge, completable by mouse, touch without dragging, and keyboard alone.
8. Every listed Lesson text element has a working Read Aloud control with sentence highlighting, speed and voice selection; "Read aloud" in the Lesson bar advances pages in sync; code blocks are announced by caption.
9. First visit shows the skippable welcome screen; each preference has an explanation with examples, effects and a preview; `/learning-preferences` is reachable at any time; selected preferences visibly change emphasis as in §8.4 and never hide content.
10. Cheatsheets are available as web pages and tagged A4 PDFs (≤ 2 pages) with Last Verified dates.
11. The build fails on every rule in §13.1.
12. axe reports no violations on any page; the manual accessibility checklist passes; `/accessibility` is published.
13. Lighthouse Performance ≥ 90 on Course pages; site usable without WebGL and with reduced motion.
14. Progress (including Notes and preferences) can be reset after confirmation, and saved to and loaded from a file.

### 16.2 Per Course release

1. All Lessons listed in §10 for that Course are live, each with Scene (only in the Lessons its §10 section lists, where it lists them), Steps, Challenge, Key Points and a Question Pool of ≥ 8.
2. All listed Cheatsheets for that Course are live.
3. Every Cloud Lesson ends with a Clean-up Step that removes all created resources.
4. Recommended Courses ("Good to learn … first" on cards) and the Suggested Path (Subject pages) render correctly.
5. Accessibility checklist passes for the new content.
