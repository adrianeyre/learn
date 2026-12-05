# 0001. Record architecture decisions

Date: 2026-03-02

## Status

Accepted

## Context

The café's app will change shape as it grows. Some of those changes will be hard to undo, and in a year nobody will
remember why they were made. A new developer who can't see the reasons may undo a good decision, or be afraid to
change a bad one.

## Decision

We will record each significant architecture decision as a short Architecture Decision Record (ADR) in
`docs/adr/`, one Markdown file per decision, numbered in order, using `docs/adr/template.md`. An ADR is never
deleted: when a decision changes, a new ADR supersedes the old one.

## Consequences

- Anyone can read why the app is the way it is, next to the code it describes.
- Writing an ADR takes ten minutes or so, which is a small price for a decision that's hard to change.
- ADRs are only useful if we keep writing them, so a pull request that makes a big structural change should add one.
