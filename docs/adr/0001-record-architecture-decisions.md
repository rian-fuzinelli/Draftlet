# ADR-0001: Record architecture decisions

- **Status:** Accepted
- **Date:** 2026-11-25

## Context

Draftlet is small, but several of its choices are deliberate and easy to undo by accident: no backend, everything sanitized, a static build that runs from any folder, a feature-first folder structure. New contributors need to know *why* these choices were made before they change them, and the reasons are not visible in the code.

## Options considered

1. **Keep reasons in commit messages and pull requests.** Free, but hard to find later and scattered.
2. **A single design document.** Easy to start, but it drifts out of date and loses the history of what changed.
3. **Architecture decision records.** One short, immutable file per decision, kept with the code.

## Decision

We will keep architecture decision records in `docs/adr/`, in the format described in [the ADR index](README.md). Requirements live separately in the [SRS](../requirements/SRS.md); ADRs refer to them by ID.

## Consequences

- A pull request that changes an architectural rule must add or supersede an ADR.
- Records cost a few minutes each to write. Small, reversible choices do not need one.
