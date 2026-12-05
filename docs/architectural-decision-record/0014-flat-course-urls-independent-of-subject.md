---
status: accepted
date: 2026-12-02
---

# Flat Course URLs, independent of Subject

Courses are grouped into Subjects (Technology now, Leadership & Management later), but Course and Lesson URLs do not include the Subject: they are `/courses/<course>/…`, with Subjects having their own pages at `/subjects/<subject>`. URLs get shared, bookmarked and indexed, so they must survive a Subject being renamed, split, or a Course moving between Subjects; the hierarchy lives in content metadata, not the path.

## Considered Options

- **Subject in the path (`/technology/docker/…`)**: mirrors the hierarchy and reads nicely, but any reorganisation breaks every link — and GitHub Pages can't issue server-side redirects.

## Consequences

- Course slugs must be unique across all Subjects (enforced at build).
- Breadcrumbs show Subject → Course → Lesson from metadata, not from the URL.
