# ADR-0008: Style with plain CSS and design tokens

- **Status:** Accepted
- **Date:** 2026-11-25
- **Related requirements:** FR-37, NFR-06, NFR-13

## Context

Draftlet has a specific look (paper, ink, a few accents with one job each) in a light and a dark theme. It has two pages and a few dozen components.

## Options considered

1. **A utility framework (Tailwind).** Fast to write, but adds a build step and spreads the visual language across class names.
2. **CSS-in-JS.** Co-locates styles with components, at a run-time or build-time cost.
3. **Plain CSS with custom properties.** No dependency; themes are a set of variables swapped by `data-theme`.

## Decision

We will write plain CSS. All colours, type and spacing come from custom properties in `src/shared/styles/tokens.css`; the dark theme redefines them under `[data-theme='night']`. Slice-specific styles live with the slice (`features/preview/ui/prose.css`, `features/landing/ui/landing.css`); the editor shell's layout lives in `app/editor/editor-app.css`.

## Consequences

- No styling dependency; themes switch without re-rendering.
- Class names follow a BEM-like convention by hand; there is no automatic scoping, so names must stay specific.
- New colours need a reason (see the contributing guidelines).
