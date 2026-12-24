# ADR-0004: Use CodeMirror 6 for the editor

- **Status:** Accepted
- **Date:** 2026-11-25
- **Related requirements:** FR-19 – FR-23, NFR-05, NFR-07

## Context

Writers need syntax highlighting for Markdown, reliable undo, keyboard shortcuts, good behaviour with IMEs, spell-checking and screen readers, and smooth typing in long documents.

## Options considered

1. **Plain `<textarea>`.** Tiny and accessible, but no highlighting, and formatting commands must manage selection and undo by hand.
2. **CodeMirror 6.** Modular, accessible, mobile-friendly, virtualised rendering, first-class Markdown support. About 300 kB gzipped together with React.
3. **Monaco.** Powerful, but large, desktop-oriented and weak on mobile.
4. **A rich-text (WYSIWYG) editor such as ProseMirror or TipTap.** Hides the Markdown source, which is the thing Draftlet exports.

## Decision

We will use CodeMirror 6 with `@codemirror/lang-markdown`, a highlight style built from the design tokens, and our own formatting commands (`features/editing/model/commands.ts`). The editor component is uncontrolled and remounted per draft (keyed by draft ID and revision) so each draft has its own undo history.

## Consequences

- The editor chunk is the largest part of the build. The landing page loads it lazily (NFR-08).
- Formatting commands operate on CodeMirror transactions and are unit-tested against a real `EditorView` in jsdom, which needs small geometry polyfills (see `src/test/setup.ts`).
