# 18. A calmer home page, "learn first" tags on Course cards, and Read Aloud in Lessons only

Date: 2026-12-03

## Status

Accepted. Narrows where [ADR 0010](0010-read-aloud-uses-web-speech-api.md) and
[ADR 0016](0016-read-aloud-speaks-in-piper-neural-voices.md) put Read Aloud controls, and moves the Suggested Path
(PRD §5.2) off the home page. Follows the same "less on screen" aim as
[ADR 0017](0017-lessons-shown-as-pages-with-a-lesson-menu.md).

## Context

The site owner found the home page busy. Each Subject showed a **Suggested Path** strip above its Course cards, and
every Course card had its own 🔊 **Read aloud** button. The path repeated what the cards already showed, and it didn't
help with the question a Learner actually asks about a single Course: "Am I ready for this one?" For example, Kafka
runs its Labs in Docker Compose, so it's much easier after the Docker Course, but nothing on the Kafka card said so.

🔊 buttons had also spread beyond Lessons, onto Course and Lesson cards, the Course page's "About this Course", the
Course Quiz, Cheatsheet sections, the Welcome screen's cards and the Learning Preferences page. Lessons are where
Read Aloud matters. Elsewhere the buttons were clutter, and screen-reader users already have their own reader.

## Decision

- **The home page no longer shows the Suggested Path.** It is still worked out from Recommended Courses and shown on
  each Subject page. The home page's "Start with …" button still points at its first Course.
- **A Course card shows "Good to learn … first"** in its footer, under the Lesson count, for each released Course in
  its `recommendedCourses`.
  For example, Kafka says "Good to learn Docker first". The tag comes from the content, so no Course is special-cased:
  Kubernetes Fundamentals (Docker) and Kubernetes in the Cloud (Kubernetes Fundamentals) show one too. It's a hint
  in plain text with a route icon, styled apart from Topic Tags, and nothing is locked.
- **🔊 Read Aloud controls appear only in Lessons**: on Steps, the Overview, Key Points, Cost Callouts, clips, the
  Lesson Quiz and the "Read aloud" button in the Back/Next bar. They are gone from Course and Lesson cards, "About
  this Course", the Course Quiz, Cheatsheet sections, the Welcome screen, Settings' Learning Preference cards and the
  Learning Preferences page, including its Listening sample. The sample in Settings → Read Aloud stays, so a Learner
  can hear a speed and voice before choosing.

## Consequences

- The home page is shorter, and each card answers "what should I know first?" where the Learner is looking.
- Courses get prerequisite hints just by listing `recommendedCourses`, with no new content field.
- Listening Learners can no longer have Cheatsheets, the Course Quiz or the Learning Preferences page read out by the
  site. Their device's screen reader or "speak selection" still works there. If it's missed, a page-level
  "Read aloud" like the Lesson bar's is the way back, not per-section buttons.
- The Course Quiz and the Lesson Quiz share one component, which hides its 🔊 controls when `quiz.kind` is `course`.
