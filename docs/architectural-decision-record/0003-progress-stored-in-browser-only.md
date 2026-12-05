---
status: accepted
date: 2026-12-02
---

# Progress stored in the browser only

Learner Progress (Completed Lessons, best Quiz scores, Badges, preferences) is stored in `localStorage` under a single key with an explicit schema version, and there are no accounts. This follows from having no backend ([ADR 0001](0001-static-site-on-github-pages.md)) and means no personal data, no sign-in friction and no privacy notice; we accept that Progress does not follow a Learner across devices or browsers.

## Consequences

- All storage access is wrapped so the site works fully when storage is blocked (Progress simply isn't kept).
- The schema version allows migrations without breaking existing Learners.
- To move Progress between browsers or devices, Learners can save it to a JSON file and load it elsewhere; the file carries the same schema version and is migrated on load like stored Progress. Nothing leaves the device unless the Learner saves a file.
