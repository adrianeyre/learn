# About Learn

[← Back to the README](../README.md)

Learn is a free, open-source training site at **https://learn.adrianeyre.co.uk**. There are no accounts,
and the site sets no cookies and doesn't track you: everything you do is saved in your own browser. Videos are on
YouTube, and load only if you play them.

## What's in it

Learn has **53 Courses** and over **500 Lessons** in three **Subjects**:

| Subject                      | Courses                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Technology**               | The Command Line, Bash Scripting, Git, Docker, Kubernetes Fundamentals, Helm & GitOps, Kafka, HTTP & curl, Networking for Developers, SQL & PostgreSQL, Redis & Caching, CI/CD with GitHub Actions, Monitoring with Prometheus & Grafana, Terraform, AWS CDK in TypeScript, Nginx & HTTPS, LangGraph                                                                                                                                                                     |
| **Development Fundamentals** | Clean Code, Functional Programming Concepts, Object-Oriented Programming, SOLID Principles, Test-Driven Development, Design Patterns, Domain-Driven Design, Software Architecture Styles, Event-Driven Architecture, API Design, Secure Coding, Data Structures & Algorithms, Databases & Data Modelling, Concurrency & Async, Debugging & Troubleshooting, Observability, How LLMs Work, Building with LLMs, Retrieval-Augmented Generation (RAG), AI Agents & Tool Use |
| **Leadership & Management**  | Becoming a Manager, Mentoring & Growing People, Difficult Conversations, Managing Performance, Hiring & Onboarding, Running Great Meetings, Building High-Performing Teams, Leading Through Change, Influencing & Stakeholder Management, Wellbeing & Resilience, Planning & Delivering Work, Money & Metrics for Managers, Making Good Decisions, Setting Direction, Leading Leaders, Communicating Clearly                                                             |

The list of Courses is built from the files in [`src/content/courses/`](../src/content/courses/), so the live site is
always the source of truth.

## How a Lesson works

Every Lesson follows the same shape, shown as pages you move through with **Next** and **Back** (or the ← and → keys):

1. **Overview**: what the Lesson is about and why it matters.
2. **Steps**: one idea at a time, each with its own 🔊 **Read aloud** button.
3. **Terminal Labs** (Technology and Development Fundamentals): a practice terminal in the browser. It explains a
   command, you type it, and it shows exactly what the real tool would print. Nothing to install.
4. **How it fits together**: short 3D clips, built in code with React Three Fiber, with a still picture where WebGL
   isn't available.
5. **Scenarios** (Leadership & Management): a conversation with the Learn Café team where you choose what to say.
6. **Challenges and a Quiz**: hands-on Challenges, then randomised Questions that explain every answer.

Each Course also has a **Course Quiz** drawn from every Lesson, and printable **Cheatsheets** (a web page and an A4
PDF).

| A Lesson                                        | A Terminal Lab                                         |
| ----------------------------------------------- | ------------------------------------------------------ |
| ![A Lesson page](images/screenshots/lesson.png) | ![A Terminal Lab](images/screenshots/terminal-lab.png) |
| **A Quiz Question with its explanation**        | **A Cheatsheet**                                       |
| ![A Quiz Question](images/screenshots/quiz.png) | ![A Cheatsheet](images/screenshots/cheatsheet.png)     |

## Made for every learner

- **Learning Preferences**: on your first visit, Learn asks how you like to learn (Visual, Listening, Reading &
  Writing, Hands-on). Your choice only changes what comes first; every Lesson still has everything
  ([ADR 0011](architectural-decision-record/0011-learning-preference-changes-emphasis-only.md)).
- **Read Aloud** in natural neural voices that run in your browser
  ([ADR 0016](architectural-decision-record/0016-read-aloud-speaks-in-piper-neural-voices.md)).
- **WCAG 2.2 AA** is release-blocking: keyboard-only use, screen readers, 400% zoom, 320 px reflow, forced colours and
  reduced motion are all tested ([ADR 0012](architectural-decision-record/0012-wcag-2-2-aa-is-release-blocking.md)).
- **Light and dark themes**, following your system setting unless you choose one in Settings.
- **Nothing is locked**: start any Lesson in any order. Recommendations are advice, never requirements.
- **Your progress**: completed Lessons, points, Badges and notes, kept only in your browser. Save it to a file to
  back it up or move to another device
  ([ADR 0003](architectural-decision-record/0003-progress-stored-in-browser-only.md)).

| The welcome screen                                    | Dark theme                                        | On a phone                                                                            |
| ----------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------- |
| ![The welcome screen](images/screenshots/welcome.png) | ![Dark theme](images/screenshots/lesson-dark.png) | <img src="images/screenshots/lesson-phone.png" alt="A Lesson on a phone" width="200"> |

## Tech

TypeScript throughout, React for every interactive component, [Astro](https://astro.build) (static output) for pages
and MDX, and React Three Fiber for the 3D clips. There's no backend: the whole site is static files on GitHub Pages
([ADR 0001](architectural-decision-record/0001-static-site-on-github-pages.md),
[ADR 0002](architectural-decision-record/0002-astro-with-react-islands-and-react-three-fiber.md)).

Content lives as files: Lessons in MDX, Questions, Challenges and Terminal Labs in YAML. The build checks every file
against the content rules and fails with the file and the rule if one breaks
([ADR 0004](architectural-decision-record/0004-content-as-files-with-build-time-validation.md)).

## Further reading

- [Product requirements](product-requirements-document/0001-learn-platform.md): what Learn is and why
- [Architectural decisions](architectural-decision-record/): every significant choice and its reasons
- [`GLOSSARY.md`](../GLOSSARY.md): the exact meaning of words like **Lesson**, **Step** and **Challenge**
- [`CONTRIBUTING.md`](../CONTRIBUTING.md): how to write content
