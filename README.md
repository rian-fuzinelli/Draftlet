<p align="center">
  <img src="public/favicon.svg" width="56" height="64" alt="" />
</p>

<h1 align="center">Draftlet</h1>

<p align="center"><em>A tiny place for your thoughts.</em></p>

<p align="center">
  A small, local-first Markdown editor that runs entirely in your browser.<br />
  No accounts. No cloud. No setup. Open it, write, preview, export, leave.
</p>

<p align="center">
  <a href="https://rian-fuzinelli.github.io/Draftlet/"><strong>Try it online</strong></a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#testing">Testing</a> ·
  <a href="docs/requirements/SRS.md">Requirements (SRS)</a> ·
  <a href="docs/adr/README.md">Decisions (ADR)</a>
</p>

![The Draftlet landing page](docs/screenshots/landing.png)

---

## Contents

- [Overview](#overview)
- [Features](#features)
- [Getting started](#getting-started)
- [Available scripts](#available-scripts)
- [Architecture](#architecture)
- [Testing](#testing)
- [Documentation](#documentation)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Privacy and data](#privacy-and-data)
- [Tech stack](#tech-stack)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

Draftlet is a Markdown editor for people who want to write without unnecessary complexity. It has two pages:

| Page | Path | Purpose |
| --- | --- | --- |
| Landing | `/` | Explains Draftlet, with a working demo editor. |
| Editor | `/app/` | Write, preview, organise and export drafts. |

Drafts are stored in the browser's `localStorage` and never leave the device. The production build is a folder of static files that can be hosted anywhere.

![The Draftlet editor in split view](docs/screenshots/editor.png)

<p>
  <img src="docs/screenshots/editor-night.png" width="62%" alt="The editor with the night theme" />
  <img src="docs/screenshots/editor-mobile.png" width="18%" alt="The editor on a phone" />
</p>

## Features

| Area | What you get |
| --- | --- |
| **Writing** | CodeMirror 6 editor with Markdown highlighting, a formatting toolbar, shortcuts, and undo history per draft. |
| **Preview** | Live GitHub-flavoured Markdown: tables, task lists, fenced code with highlighting for a dozen languages. Write, Split and Read views; phones get one pane at a time. |
| **Safety** | Everything rendered is sanitized with DOMPurify. HTML pasted into a draft cannot run scripts. |
| **Drafts** | Create, rename, duplicate and delete. Deleted drafts stay in *Recently deleted* for 30 days. |
| **Autosave** | Saves a moment after you type and when you leave the page. Tells you plainly if a save fails and why. |
| **Export** | Download as `.md` (the exact source) or as a standalone `.html` page with light and dark reading styles and no outside requests. |
| **Comfort** | Day and night themes that follow your system until you choose; keyboard shortcuts with a cheat sheet; accessible names and focus for every control. |
| **Small** | No backend, no analytics, no cookies, fonts bundled. |

The complete, numbered list of requirements is in the [Software Requirements Specification](docs/requirements/SRS.md).

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) 20 or newer (npm comes with it).

### Install and run

```bash
git clone https://github.com/rian-fuzinelli/draftlet.git
cd draftlet
npm install
npm run dev
```

Vite prints a local address, by default <http://localhost:5173>. The landing page is at `/` and the editor at `/app/`.

### Production build

```bash
npm run build     # type-checks, then writes the static site to dist/
npm run preview   # serves dist/ at http://localhost:4173
```

## Available scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite dev server with hot reload. |
| `npm run build` | Type-checks with `tsc`, then builds both pages into `dist/`. |
| `npm run preview` | Serves the production build locally. |
| `npm run typecheck` | Runs the TypeScript compiler without emitting files. |
| `npm test` | Runs all unit, component and screen tests once (Vitest). |
| `npm run test:watch` | Runs the tests in watch mode. |
| `npm run test:e2e` | Runs the Playwright smoke test against `npm run preview` (needs `npx playwright install chromium` once). |

## Architecture

Draftlet's front end is organised as **vertical slices**: each feature owns its logic, hooks, components, styles and tests in one folder, and exposes a small public API. Pages are thin composition roots. The reasoning and the rules are in [ADR-0002](docs/adr/0002-vertical-slice-architecture.md).

### Folder structure

```
index.html                    landing page entry
app/index.html                editor entry
src/
├── app/                      composition roots (one per page)
│   ├── editor/               EditorApp: wires the slices into the editor screen
│   └── landing/              mounts the landing slice
├── features/                 vertical slices
│   ├── drafts/               library model, persistence hook, sidebar, title, empty state, save status
│   ├── editing/              CodeMirror editor, formatting commands, toolbar
│   ├── preview/              Markdown → sanitized HTML, preview component, prose styles
│   ├── export/               .md / .html export and the Export menu
│   ├── stats/                word, character and reading-time counts
│   ├── shortcuts/            global keyboard commands and the shortcuts sheet
│   ├── view-preferences/     Write/Split/Read mode, theme, sidebar visibility
│   └── landing/              the landing page, its demo and illustrations
├── shared/                   shared kernel (knows nothing about drafts)
│   ├── ui/                   Popover, MenuItem, Toasts, brand mark
│   ├── lib/                  platform keys, media queries, relative time, preferences
│   ├── content/              sample documents
│   ├── styles/               design tokens and base styles
│   └── config.ts             repository URL and page paths
└── test/                     test set-up and factories
docs/
├── requirements/SRS.md       software requirements specification
├── adr/                      architecture decision records
└── screenshots/
e2e/smoke.cjs                 Playwright smoke test
```

Inside each slice:

```
features/<slice>/
├── model/          pure TypeScript: types and functions, no React, no CSS
├── hooks/          React hooks
├── ui/             components and slice-specific CSS
├── **/__tests__/   tests next to the code they cover
└── index.ts        public API: the only entry point for code outside the slice
```

### Dependency rules

```mermaid
flowchart TD
  subgraph app["app/ (composition roots)"]
    EA[editor/EditorApp]
    LM[landing/main]
  end
  subgraph features["features/ (vertical slices)"]
    drafts
    editing
    preview
    export
    stats
    shortcuts
    vp[view-preferences]
    landing
  end
  shared["shared/ (kernel)"]

  EA --> drafts & editing & preview & export & stats & shortcuts & vp
  LM --> landing
  landing --> editing & preview & export & stats
  export --> preview
  features --> shared
  app --> shared
```

1. Code outside a slice imports from its `index.ts`. The exception is pure logic under `model/`, which may be imported directly so that bundles do not pull in components and CSS they do not use.
2. `shared/` never imports from `features/` or `app/`.
3. `app/` composes slices and owns layout, not feature logic.
4. No dependency cycles between slices.

### Key design decisions

| Decision | Record |
| --- | --- |
| Vertical slices for the front end | [ADR-0002](docs/adr/0002-vertical-slice-architecture.md) |
| Local-first storage in `localStorage`, no backend | [ADR-0003](docs/adr/0003-local-first-storage.md) |
| CodeMirror 6 as the editor | [ADR-0004](docs/adr/0004-codemirror-editor.md) |
| marked + DOMPurify, one sanitizing renderer | [ADR-0005](docs/adr/0005-sanitized-markdown-rendering.md) |
| Static multi-page Vite build with relative paths | [ADR-0006](docs/adr/0006-static-multi-page-build.md) |
| Vitest + Testing Library, tests co-located per slice | [ADR-0007](docs/adr/0007-testing-strategy.md) |
| Plain CSS with design tokens | [ADR-0008](docs/adr/0008-plain-css-design-tokens.md) |

## Testing

```bash
npm test
```

The suite runs on Vitest with jsdom and Testing Library, at three levels:

| Level | Covers | Example |
| --- | --- | --- |
| **Model** | Pure functions: the library, Markdown rendering and sanitizing, exports, stats, view-mode rules, shortcut matching, formatting commands | `features/drafts/model/__tests__/library.test.ts` |
| **Component / hook** | One component or hook in isolation: sidebar, trash row, title field, empty state, save indicator, toolbar, editor, preview, export menu, mode switch, theme toggle, shortcuts dialog, popover, toasts, `useLibrary`, `useViewPreferences`, `useGlobalShortcuts` | `features/drafts/ui/__tests__/Sidebar.test.tsx` |
| **Screen** | A whole page built from slices: the editor (create, rename, delete and undo, modes, theme, export, shortcuts, phone layout) and the landing page | `app/editor/__tests__/EditorApp.test.tsx` |

Tests query the interface by role and accessible name, the way a screen reader would, so they also guard accessibility. Shared set-up lives in `src/test/setup.ts` (storage reset and the browser APIs jsdom lacks) and `src/test/factories.ts` (drafts and libraries).

A Playwright smoke test exercises the built app in Chromium:

```bash
npx playwright install chromium   # once
npm run build && npm run preview  # terminal 1
npm run test:e2e                  # terminal 2
```

## Documentation

| Document | Contents |
| --- | --- |
| [Software Requirements Specification](docs/requirements/SRS.md) | Scope, users, constraints, numbered functional (FR), interface (IR), non-functional (NFR) and data (DR) requirements, and a traceability matrix from each requirement to its code and tests. Structured after ISO/IEC/IEEE 29148. |
| [Architecture decision records](docs/adr/README.md) | One record per significant decision, with context, options considered, decision and consequences. Includes a template for new records. |
| [Contributing guide](CONTRIBUTING.md) | How to propose and make changes. |

When a change affects behaviour, update the SRS. When it changes an architectural rule, add an ADR (or supersede an existing one).

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| <kbd>Ctrl/⌘</kbd> <kbd>S</kbd> | Save now (Draftlet also saves as you type) |
| <kbd>Ctrl/⌘</kbd> <kbd>N</kbd> or <kbd>Alt/⌥</kbd> <kbd>N</kbd> | New draft |
| <kbd>Ctrl/⌘</kbd> <kbd>B</kbd> | Bold |
| <kbd>Ctrl/⌘</kbd> <kbd>I</kbd> | Italic |
| <kbd>Ctrl/⌘</kbd> <kbd>K</kbd> | Insert link |
| <kbd>Ctrl/⌘</kbd> <kbd>E</kbd> | Inline code |
| <kbd>Ctrl/⌘</kbd> <kbd>Shift</kbd> <kbd>X</kbd> | Strikethrough |
| <kbd>Ctrl/⌘</kbd> <kbd>Shift</kbd> <kbd>P</kbd> or <kbd>Alt/⌥</kbd> <kbd>P</kbd> | Show or hide the preview |
| <kbd>Ctrl/⌘</kbd> <kbd>/</kbd> | Show all shortcuts |

Some browsers reserve <kbd>Ctrl</kbd> <kbd>N</kbd> (new window) and <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>P</kbd> (private window in Firefox) and never pass them to a web page. The <kbd>Alt/⌥</kbd> versions always work.

## Privacy and data

Draftlet has no server. Concretely:

- Drafts are stored in your browser's `localStorage` under the key `draftlet.library.v1`, on the device you are using. They are **not encrypted**: anyone with access to that browser profile can read them.
- Nothing is uploaded. There are no accounts, no analytics and no cookies, and the fonts are bundled, so the page does not contact font services or CDNs.
- Images in your drafts are loaded from the addresses you write, like any web page would.

The trade-offs, said plainly: clearing your browser's site data deletes your drafts, drafts do not sync between browsers or devices, private windows usually forget everything when closed, and browsers limit local storage to roughly 5 MB per site. Draftlet tells you if a save fails. Export anything you want to keep.

## Tech stack

| Piece | Used for |
| --- | --- |
| [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) (strict) | The interface |
| [Vite](https://vite.dev) | Dev server and static multi-page build |
| [CodeMirror 6](https://codemirror.net) | The editor, with Markdown syntax highlighting |
| [marked](https://marked.js.org) | Markdown to HTML (GitHub-flavoured) |
| [DOMPurify](https://github.com/cure53/DOMPurify) | Sanitizing that HTML |
| [highlight.js](https://highlightjs.org) | Colours in code blocks (a dozen bundled languages) |
| [Lucide](https://lucide.dev) | Icons |
| [Geist, Geist Mono](https://vercel.com/font), [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif) | Typefaces, self-hosted via Fontsource |
| [Vitest](https://vitest.dev), [Testing Library](https://testing-library.com), [jsdom](https://github.com/jsdom/jsdom) | Unit, component and screen tests |
| [Playwright](https://playwright.dev) | End-to-end smoke test |

Styling is plain CSS with custom properties (`src/shared/styles/tokens.css`); there is no CSS framework.

## Deployment

`dist/` is self-contained and uses relative paths, so it can be uploaded to GitHub Pages, Netlify, Render (as a static site), any web server, or a sub-folder of an existing site. No server configuration or rewrites are needed.

If you publish your own copy, change `REPO_URL` in `src/shared/config.ts` so the GitHub links point to it.

## Roadmap

- **Optional sync API.** A separately hosted backend so drafts can be stored outside the browser. It will get its own requirements in the SRS and a new ADR revisiting [ADR-0003](docs/adr/0003-local-first-storage.md); local-first will remain the default.
- **Import** of existing `.md` files.
- **Lint rule for slice boundaries** if the import rules in ADR-0002 start being broken.

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first; Draftlet tries hard to stay small.

## License

[MIT](LICENSE)
