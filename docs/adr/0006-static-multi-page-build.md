# ADR-0006: Ship a static, multi-page Vite build with relative paths

- **Status:** Accepted
- **Date:** 2026-11-25
- **Related requirements:** C-1, C-2, C-3, NFR-08, NFR-09

## Context

Draftlet has a landing page and an editor. Both must work from GitHub Pages, a sub-folder of another site, or a plain web server, without server-side routing or rewrites.

## Options considered

1. **Single-page app with client-side routing.** One entry, but deep links need server rewrites, and the landing page would carry the editor's code.
2. **A framework with static export (Next.js, Astro).** Capable, but more machinery than two pages need.
3. **Vite multi-page build.** Two HTML entry points, shared chunks, plain static output.

## Decision

We will build with Vite using two inputs (`index.html` and `app/index.html`) and `base: './'`, so every asset URL is relative. Fonts are bundled with Fontsource. The editor's entry applies the saved theme in an inline script before first paint.

## Consequences

- `dist/` can be copied anywhere and opened directly.
- Links between the pages are relative (`./app/index.html`, `../index.html`), configured in `src/shared/config.ts`.
- Code shared by both pages is split into common chunks automatically; the CodeMirror chunk is only preloaded by the editor page.
