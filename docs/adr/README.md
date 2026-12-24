# Architecture decision records

This folder records the significant decisions behind Draftlet's architecture: what was decided, why, and what it costs. Records follow the format proposed by Michael Nygard (*Context, Decision, Consequences*), with a short list of the options that were considered.

## Rules

- One decision per file, named `NNNN-short-title.md`, numbered in order.
- Records are immutable once **Accepted**. To change a decision, write a new record that supersedes the old one, and set the old one's status to **Superseded by ADR-NNNN**.
- Statuses: **Proposed**, **Accepted**, **Deprecated**, **Superseded**.
- Link requirements from the [SRS](../requirements/SRS.md) by ID when a decision exists because of them.
- Start from [`template.md`](template.md).

## Log

| ADR | Title | Status |
| --- | --- | --- |
| [0001](0001-record-architecture-decisions.md) | Record architecture decisions | Accepted |
| [0002](0002-vertical-slice-architecture.md) | Organise the front end as vertical slices | Accepted |
| [0003](0003-local-first-storage.md) | Store drafts locally in `localStorage`, with no backend | Accepted |
| [0004](0004-codemirror-editor.md) | Use CodeMirror 6 for the editor | Accepted |
| [0005](0005-sanitized-markdown-rendering.md) | Render with marked and sanitize everything with DOMPurify | Accepted |
| [0006](0006-static-multi-page-build.md) | Ship a static, multi-page Vite build with relative paths | Accepted |
| [0007](0007-testing-strategy.md) | Test slices with Vitest and Testing Library, co-located | Accepted |
| [0008](0008-plain-css-design-tokens.md) | Style with plain CSS and design tokens | Accepted |
