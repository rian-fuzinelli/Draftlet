# ADR-0002: Organise the front end as vertical slices

- **Status:** Accepted
- **Date:** 2026-11-25
- **Related requirements:** NFR-11, NFR-12

## Context

The first version of Draftlet grouped code by technical layer: `app/` for components, `editor/` for the editor and preview, `lib/` for framework-free logic, `brand/` and `styles/` for presentation. Working on one feature, for example "delete and restore drafts", meant touching `lib/library.ts`, `app/useLibrary.ts`, `app/Sidebar.tsx` and `app/App.tsx`, which also held the theme toggle, view-mode switch, title field, empty state, save indicator, export menu and keyboard handling. `App.tsx` had become the place where every feature met, and only a small part of it could be unit-tested.

Draftlet is expected to grow (a backend API for optional sync is planned), so the cost of this layout would rise.

## Options considered

1. **Keep the layered layout.** No migration cost, but features stay spread across folders and the shell keeps growing.
2. **Atomic design (atoms / molecules / organisms).** Organises *components* by size, not by what they do; logic and hooks still need another home.
3. **Feature-Sliced Design.** A full methodology with layers (`app`, `pages`, `widgets`, `features`, `entities`, `shared`) and strict import rules. Powerful, but more ceremony than a two-page app needs.
4. **Vertical Slice Architecture (VSA).** One folder per feature that owns its model, hooks, UI and tests; a small shared kernel; thin composition roots.

## Decision

We will use **vertical slices**, adapted to a client-side React application:

```
src/
  app/                    composition roots, one per page
    editor/               EditorApp (the editor screen) + its entry point and layout CSS
    landing/              landing page entry point
  features/               one folder per slice
    <slice>/
      model/              framework-free logic and types (no React, no CSS)
      hooks/              React hooks for the slice
      ui/                 React components and slice-specific CSS
      **/__tests__/       tests next to the code they test
      index.ts            the slice's public API
  shared/                 the shared kernel: generic UI, helpers, content, styles, config
  test/                   test set-up and factories
```

The slices are `drafts`, `editing`, `preview`, `export`, `stats`, `shortcuts`, `view-preferences` and `landing`.

Import rules:

1. **Code outside a slice imports from its `index.ts`.** A slice's other files are private.
2. **Exception for pure logic.** Code that needs only a slice's framework-free logic may import from `<slice>/model/…` directly. This keeps components and their CSS out of bundles that do not need them; for example, the landing page and the HTML export use the Markdown renderer without loading the preview component and its prose styles.
3. **`shared/` never imports from `features/` or `app/`.** It knows nothing about drafts.
4. **`app/` composes slices.** It owns layout and the wiring between slices, and no feature logic of its own.
5. **Slices depend on each other only when the domain does**, and never in a cycle. Current edges: `export → preview`, `landing → editing, preview, export, stats`.

## Consequences

- A feature can be read, changed and tested inside one folder. The editor screen (`EditorApp.tsx`) shrank to composition and layout.
- Components that were private to `App.tsx` (title field, mode switch, theme toggle, save indicator, empty state, export menu) are now separate, tested units.
- Keyboard handling became a pure function (`matchGlobalShortcut`) plus a small hook, which made it testable without a browser.
- More files and deeper import paths. Each slice's `index.ts` must be kept in sync with what other code needs.
- Global styles in `app/editor/editor-app.css` were not split per slice. They are layout rules for the editor shell and are cheaper to keep together; a slice that grows its own styles should own them (as `preview` does with `prose.css`).
- The import rules are enforced by review, not by tooling. If they start to be broken, add a lint rule (for example `eslint-plugin-boundaries`) in a new ADR.
