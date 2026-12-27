# Learn

A fun, interactive training site where learners explore topics through bite-size Lessons with guided Terminal Labs and short 3D clips, and test themselves with multiple-choice Quizzes.

## Language

### Content

**Subject**:
The top-level grouping of Courses, such as Technology, Development Fundamentals or Leadership & Management; every Course belongs to exactly one.
_Avoid_: Category, area, school, faculty

**Course**:
A self-contained topic within a Subject, made up of Lessons and ending in a Course Quiz.
_Avoid_: Class, programme, track

**Recommended Course**:
A Course suggested as helpful to take before another; advisory only, never a lock.
_Avoid_: Prerequisite

**Suggested Path**:
An ordered chain of Courses derived from Recommended Courses, shown on the Subject page. A Subject may have several, one for each longest chain from a Course that needs nothing first.
_Avoid_: Learning path, curriculum, track

**Topic Tag**:
A label grouping related Courses within a Subject, such as Containers or Streaming; a Course may have several.
_Avoid_: Category, Subject

**Lesson**:
A bite-size, self-contained unit of a Course that can be started in any order.
_Avoid_: Chunk, bite, module, section, chapter

**Overview**:
The few paragraphs on the first page of every Lesson ("About this Lesson") and at the top of every Course saying what it covers, why it matters and what the Learner will do.
_Avoid_: Intro, summary, abstract

**Step**:
One stage within a Lesson's narrative, teaching one idea; the Learner moves through Steps with Next and Back.
_Avoid_: Slide, page (a Step is one of a Lesson's pages, but not every page is a Step)

**Lesson page**:
One screen of a Lesson, moved through with Back and Next: "About this Lesson" (the Overview) first, then each Step, then the Practise page.

**Practise page**:
A Lesson's last page, holding its Challenges (one at a time) and the Lesson Quiz.

**Lesson menu**:
The menu down the left of a Lesson listing its pages, "Helpful to read first" and the Course's Cheatsheets.
_Avoid_: Sidebar, table of contents

**Terminal Lab**:
A guided walkthrough in a pretend terminal: each Lab Step explains a command, the Learner types it, and the terminal shows what a real one would print. Every Lesson in a Subject with `terminalLabs: required` (Technology, Development Fundamentals) has at least one, placed inside a Step.
_Avoid_: Simulator, console, sandbox, exercise

**Scene**:
A 3D model that shows how the parts of a concept fit together, played as a short "How it fits together" clip under a Lesson's Overview.
_Avoid_: Model, viewer, 3D widget, video

**Video**:
A narrated recording of a Lesson, or a short overview of a Course, on YouTube, with its transcript on the page.
_Avoid_: Clip (a Scene's), screencast, tutorial

**Narration script**:
The committed file a Video is made from: what the narrator says, and what is on screen as they say it. It is also the Video's subtitles and transcript.
_Avoid_: Storyboard, voice-over

**Hotspot**:
A clickable point on a Scene that reveals a label or explanation (not shown in clips).
_Avoid_: Marker, pin, annotation

**Challenge**:
A small, scored hands-on task, such as placing, connecting or ordering things, shown after a Lesson's Steps; every Lesson has at least one, and it never counts towards a Quiz.
_Avoid_: Exercise, activity, game

**Scenario**:
A Challenge that is a short branching conversation: the Learner chooses what to say, each choice is graded best, okay or poor with feedback, and the conversation leads to a good, mixed or poor ending. The main hands-on practice in Leadership & Management Lessons.
_Avoid_: Role-play, simulation, dialogue tree

**Learn Café team**:
The fixed cast of café staff that Leadership & Management Lessons, Scenarios and Questions are written around; the Learner is their newly promoted manager. Defined once in [`docs/learn-cafe-team.md`](docs/learn-cafe-team.md).
_Avoid_: Characters, personas

**One-off person**:
Someone outside the Learn Café team who appears in only one Course's Scenarios, such as a job candidate or a supplier, because the storyline needs them; listed in the cast note and never joins the team.
_Avoid_: Extra, guest character

**HR Callout**:
The standard note, placed at the Step where a topic touches employment policy or law, telling the Learner to check with their HR team; required in any Lesson that sets `hrCallout: true`.
_Avoid_: Legal disclaimer, warning

**Key Points**:
The authored 3–5 point summary at the end of every Lesson.
_Avoid_: Summary, takeaways, TL;DR

**Notes**:
A Learner's own free-text jottings on a Lesson, kept in their Progress.

**Preference Block**:
Optional Lesson content tagged for one Learning Preference, shown first or expanded for Learners with that preference and collapsed for others.
_Avoid_: Variant, track

**Recommended Lesson**:
A Lesson, in the same or another Course, suggested as helpful to read before another; advisory only, never a lock.
_Avoid_: Prerequisite, dependency

**Sample App**:
The single small Python web service carried through the Docker and Kubernetes Courses (and extended with events in Kafka and an `/api/` in HTTP & curl) so that commands and manifests build on one another.
_Avoid_: Demo app, example app

**Practice Repository**:
A small Learn Café codebase that a Learner builds on their own computer with one script, used by one Course's Terminal Labs (such as Git or SOLID) and kept separate from the Sample App.
_Avoid_: Demo repo, example project

**Practice Model**:
The small, scripted stand-in for a Large Language Model inside each AI Course's Practice Repository: free, offline and the same output on every run, so Terminal Labs are faithful. It has its own tokeniser, next-token probabilities, seeded sampling, fixed embeddings and authored assistant responses, and can optionally be pointed at a real OpenAI-compatible endpoint ([ADR 0023](docs/architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)).
_Avoid_: Fake model, mock LLM, simulator

**Cloud Lesson**:
A Lesson whose instructions create billable resources in a cloud provider, and so carries a Cost Callout and a Clean-up Step.

**Cost Callout**:
The standard warning at the start of a Cloud Lesson stating likely cost and free-tier options.

**Clean-up Step**:
The mandatory final Step of a Cloud Lesson that removes every resource the Lesson created.

**Cheatsheet**:
A downloadable, printable summary of one theme of a Course's key learning, also readable as a web page; never gated.
_Avoid_: Reference card, crib sheet, handout

**Last Verified**:
The date a Lesson or Cheatsheet was last confirmed accurate, plus the tool versions used where it contains commands or code.

### Assessment

**Quiz**:
A set of multiple-choice Questions drawn at random from a Question Pool, with answer order shuffled on every Attempt.
_Avoid_: Test, exam, assessment

**Lesson Quiz**:
A short Quiz at the end of a Lesson, drawn from that Lesson's Question Pool.

**Course Quiz**:
A final Quiz drawn from the Question Pools of all Lessons in a Course; always available regardless of Lesson completion.
_Avoid_: Final exam

**Question**:
A single multiple-choice prompt with one correct Option and several distractors.

**Option**:
One selectable answer to a Question.
_Avoid_: Choice, answer (ambiguous with the learner's response)

**Question Pool**:
The full set of Questions authored for a Lesson, from which a Quiz draws a subset.
_Avoid_: Question bank

**Attempt**:
One run-through of a Quiz by a learner, with its own question selection and Option order.
_Avoid_: Try, session

**Explanation**:
Authored text shown after a Question is answered, explaining why the correct Option is correct.
_Avoid_: Feedback, rationale

**Pass Mark**:
The minimum Quiz score (70%) needed to pass; passing a Lesson Quiz completes the Lesson.

**Streak**:
A run of consecutive correct answers within a single Attempt.

**Star Rating**:
A 1–3 star summary of a Learner's score at the end of an Attempt.

**Badge**:
An award a Learner earns for a milestone, such as completing a Course or scoring 100% on a Quiz.
_Avoid_: Achievement, trophy

**Milestone Badge**:
A Badge for something done anywhere on the site, such as a first Lesson, 10 Lessons or 1,000 points.

**Course Badge**:
The Badge for a Completed Course.

**Level**:
A named step that points climb through, from Level 1 (Newcomer) to Level 9 (Legend).
_Avoid_: Rank, tier (tier is a Badge's metal)

### Learner

**Learner**:
Anyone using the site; anonymous, with no account.
_Avoid_: User, student

**Progress**:
A Learner's record of completed Lessons, best Quiz scores, Badges and preferences, held only on their own device.

**Learning Preference**:
One or more of Visual, Listening, Reading & Writing and Hands-on that a Learner says they favour; it changes emphasis and defaults only, never what content is available.
_Avoid_: Learning style, VARK type

**Balanced**:
The state of having no Learning Preference set, where nothing is emphasised.

**Read Aloud**:
Speaking on-screen text to the Learner on request, with the current sentence highlighted.
_Avoid_: Text-to-speech, narration, voice-over

**Completed Lesson**:
A Lesson whose Lesson Quiz the Learner has passed.

**Completed Course**:
A Course in which every Lesson is a Completed Lesson and the Course Quiz has been passed.
