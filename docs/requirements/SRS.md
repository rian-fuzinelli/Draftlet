# Software Requirements Specification: Draftlet

| | |
| --- | --- |
| **Product** | Draftlet, a small local-first Markdown editor |
| **Version of this document** | 1.0 |
| **Software version** | 0.1.0 |
| **Structure** | Adapted from ISO/IEC/IEEE 29148:2018 (the successor to IEEE 830) |
| **Status** | Baseline. Describes the software as built. |

## Contents

1. [Introduction](#1-introduction)
2. [Overall description](#2-overall-description)
3. [Functional requirements](#3-functional-requirements)
4. [External interface requirements](#4-external-interface-requirements)
5. [Non-functional requirements](#5-non-functional-requirements)
6. [Data requirements](#6-data-requirements)
7. [Verification](#7-verification)
8. [Appendix: traceability matrix](#8-appendix-traceability-matrix)

---

## 1. Introduction

### 1.1 Purpose

This document states what Draftlet must do and the qualities it must have. It is written for the people who build, review, test and maintain Draftlet. Each requirement has a stable ID (`FR-…`, `NFR-…`, `IR-…`, `DR-…`) so that code, tests, pull requests and [architecture decision records](../adr/README.md) can refer to it.

### 1.2 Scope

Draftlet is a static web application with two pages:

- a **landing page** (`/`) that explains the product and contains a working demo editor;
- an **editor** (`/app/`) where people write Markdown drafts, preview them, and export them.

Draftlet has no server component, no accounts, and no network persistence. Drafts are stored in the browser that created them. Cloud sync, collaboration, and a backend API are **out of scope** for this version (see [§2.6](#26-planned-evolution)).

### 1.3 Definitions

| Term | Meaning |
| --- | --- |
| **Draft** | One Markdown document with a title, content, timestamps, and an optional deletion time. |
| **Library** | The set of all drafts in a browser, plus which one is open. Stored as one JSON value. |
| **Live draft** | A draft that is not deleted. |
| **Recently deleted** | Drafts that were deleted less than 30 days ago and can be restored. Also called the trash. |
| **Purge** | Removing a deleted draft permanently. |
| **Mode** | Which panes the editor shows: *Write* (source only), *Split* (source and preview), *Read* (preview only). |
| **Compact layout** | The layout used when the viewport is 820 CSS pixels wide or narrower. |
| **GFM** | GitHub-flavoured Markdown. |
| **Slice** | A vertical feature module under `src/features/` (see [ADR-0002](../adr/0002-vertical-slice-architecture.md)). |

### 1.4 References

- ISO/IEC/IEEE 29148:2018, *Systems and software engineering: Life cycle processes, Requirements engineering*.
- [GitHub Flavored Markdown Spec](https://github.github.com/gfm/).
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/), level AA.
- [Architecture decision records](../adr/README.md) for this project.

---

## 2. Overall description

### 2.1 Product perspective

Draftlet is self-contained. The production build is a folder of static files (HTML, JavaScript, CSS, fonts, one SVG icon) that any static host can serve, including from a sub-folder. At run time the only external resources it loads are images that a writer references in a draft.

```
┌──────────────────────────── Browser ────────────────────────────┐
│  Landing page (/)            Editor (/app/)                      │
│        │                          │                              │
│        └─── shared code ──────────┤                              │
│                                   ▼                              │
│                         localStorage (drafts, preferences)       │
└──────────────────────────────────────────────────────────────────┘
```

### 2.2 Product functions

- Write Markdown with syntax highlighting and formatting shortcuts.
- See a sanitized, live preview of the Markdown.
- Keep several drafts, rename, duplicate, delete, restore and purge them.
- Save automatically in the browser.
- Export a draft as Markdown or as a standalone HTML page.
- Switch between light and dark themes and between view modes.

### 2.3 User classes

| Class | Description | Needs |
| --- | --- | --- |
| **Writer** | Anyone writing notes, posts or documentation. Primary user. | Fast start, no setup, nothing lost, simple export. |
| **Keyboard user** | Prefers or needs to work without a mouse, including screen-reader users. | Every action reachable by keyboard, clear names and focus. |
| **Phone user** | Writes on a narrow touch screen. | One pane at a time, reachable controls. |
| **Visitor** | Reads the landing page to decide whether to use Draftlet. | Understand the product quickly, try it without leaving the page. |
| **Maintainer** | Changes, tests and deploys Draftlet. | Clear structure, tests, a static build. |

### 2.4 Operating environment

- Current versions of Chromium-based browsers, Firefox and Safari, on desktop and mobile.
- JavaScript enabled. Without it, the editor shows a message saying it needs JavaScript.
- `localStorage` available for persistence. Draftlet still runs without it but cannot save (FR-15).
- Building requires Node.js 20 or newer.

### 2.5 Constraints

- **C-1** No backend, no accounts, no analytics, no cookies, no third-party requests at run time.
- **C-2** The build output uses relative paths so it runs from any folder.
- **C-3** Fonts are bundled; no font or CDN requests.
- **C-4** Code is TypeScript in strict mode.
- **C-5** License: MIT.

### 2.6 Planned evolution

A backend API, hosted separately, is planned so that drafts can optionally be stored outside the browser. When it is designed, its requirements will be added to this document, and [ADR-0003](../adr/0003-local-first-storage.md) will be revisited. Until then, C-1 applies in full.

### 2.7 Assumptions and dependencies

- Browsers limit `localStorage` to roughly 5 MB per site. Draftlet does not work around this limit; it reports it (FR-15).
- Private browsing modes may discard storage when the window closes.
- Third-party libraries (React, CodeMirror, marked, DOMPurify, highlight.js) behave as documented.

---

## 3. Functional requirements

Priority uses MoSCoW: **M**ust, **S**hould, **C**ould.

### 3.1 Drafts (slice `drafts`)

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-01 | On the first visit in a browser, the editor shall open a welcome draft that demonstrates the supported Markdown. | M |
| FR-02 | After the welcome draft has been shown once, an empty library shall stay empty; the welcome draft shall not reappear. | M |
| FR-03 | The writer shall be able to create a new draft. New drafts are named "Untitled draft", then "Untitled draft 2", and so on, without duplicating an existing name. | M |
| FR-04 | The sidebar shall list live drafts, most recently edited first, each with its title, a relative edit time ("just now", "5 min ago", "yesterday", a date after a week) and an excerpt of its first meaningful line. | M |
| FR-05 | The open draft shall be marked in the list. | M |
| FR-06 | The writer shall be able to rename a draft in place. Whitespace is collapsed, the title is trimmed to at most 120 characters, an empty title is rejected, and Escape restores the previous title. | M |
| FR-07 | The writer shall be able to duplicate a draft. The copy is titled "‹title› (copy)", then "(copy 2)", and so on, and opens immediately. | S |
| FR-08 | Deleting a draft shall move it to Recently deleted, open the next live draft, and offer an Undo for a few seconds. | M |
| FR-09 | Deleted drafts shall be kept for 30 days and then dropped the next time the library is loaded. | M |
| FR-10 | The writer shall be able to restore a deleted draft; it becomes the open draft. | M |
| FR-11 | The writer shall be able to delete a draft forever, only after a second confirming click. | M |
| FR-12 | When no live drafts exist, the editor shall show an empty state with a "New draft" action, and, if any drafts are in Recently deleted, a way to open that list. | M |

### 3.2 Persistence (slice `drafts`)

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-13 | Every change shall be saved to `localStorage` automatically about 450 ms after the last change. | M |
| FR-14 | Unsaved changes shall be written immediately when the page is hidden or closed. | M |
| FR-15 | The status bar shall show "Saving…", "Saved locally ‹time›", or "Not saved". When saving fails it shall say why (storage full, or storage blocked) and suggest exporting. | M |
| FR-16 | Ctrl/⌘+S shall save at once and confirm with a message. | S |
| FR-17 | When another tab saves the library, an idle tab shall load that version. A tab with unsaved changes keeps its own. | S |
| FR-18 | Malformed stored data shall be ignored item by item; it shall never prevent the editor from starting. | M |

### 3.3 Editing (slice `editing`)

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-19 | The editor shall highlight Markdown syntax, wrap long lines, and keep a separate undo history per draft. | M |
| FR-20 | A toolbar shall offer: heading 1–3, bold, italic, strikethrough, inline code, link, image, bulleted list, numbered list, quote, code block, table, and divider. | M |
| FR-21 | Wrapping commands (bold, italic, strikethrough, inline code) shall toggle: applying one to already-wrapped text removes the markers. With no selection they insert a selected placeholder. | M |
| FR-22 | Line commands (headings, lists, quote) shall toggle on every selected line. Heading levels replace each other; numbered lists are numbered in order. | M |
| FR-23 | Shortcuts: Ctrl/⌘+B bold, +I italic, +K link, +E inline code, +Shift+X strikethrough, Tab indent. | M |

### 3.4 Preview (slice `preview`)

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-24 | The preview shall render GFM: headings, emphasis, strikethrough, links, images, lists, task lists, blockquotes, inline code, fenced code, tables and horizontal rules. | M |
| FR-25 | Fenced code in bash, CSS, Go, JavaScript, JSON, Markdown, Python, Rust, SQL, TypeScript, XML/HTML and YAML (and their common aliases) shall be syntax-highlighted. Other languages shall be shown as escaped plain text. | S |
| FR-26 | All rendered HTML shall be sanitized: no scripts, event-handler attributes, `javascript:` URLs, iframes, forms or style tags. | M |
| FR-27 | Links to other pages shall open in a new tab with `rel="noopener noreferrer"`; in-page anchors shall not. | M |
| FR-28 | Rendering shall be deferred so that typing never waits for the preview. | S |
| FR-29 | In Split mode, scrolling the source shall scroll the preview to the same relative position. | C |

### 3.5 Export (slice `export`)

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-30 | The writer shall be able to download the open draft as `.md`, byte-for-byte the source. | M |
| FR-31 | The writer shall be able to download the open draft as a standalone `.html` page with built-in light and dark reading styles, sanitized content, and no external requests. | M |
| FR-32 | Export file names shall be derived from the title: lowercase ASCII, words joined by hyphens, accents removed, at most 60 characters, "draft" when nothing is left. | M |
| FR-33 | After an export, a message shall name the file. | S |

### 3.6 View preferences (slice `view-preferences`)

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-34 | The writer shall be able to choose Write, Split or Read mode. | M |
| FR-35 | In the compact layout, Split shall be unavailable and treated as Write, and Read shall be labelled "Preview". | M |
| FR-36 | Ctrl/⌘+Shift+P or Alt/⌥+P shall show or hide the preview. | S |
| FR-37 | The writer shall be able to switch between a light ("paper") and a dark ("night") theme. Until they do, the theme follows the system setting. The theme shall be applied before first paint. | M |
| FR-38 | The writer shall be able to hide and show the drafts sidebar; on the compact layout it is a drawer that closes after a choice. | M |
| FR-39 | Mode, theme and sidebar visibility shall be remembered per browser. | S |

### 3.7 Shortcuts (slice `shortcuts`)

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-40 | Ctrl/⌘+N or Alt/⌥+N shall create a new draft. The Alt variants exist because some browsers reserve the Ctrl ones. | M |
| FR-41 | Ctrl/⌘+/ shall open and close a sheet listing every shortcut. | S |
| FR-42 | On Apple platforms, ⌘ shall replace Ctrl in both behaviour and labels. | M |

### 3.8 Statistics (slice `stats`)

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-43 | The status bar shall show the word count, character count and reading time (220 words per minute, at least 1 minute). Markdown punctuation and link URLs shall not count as words. | S |

### 3.9 Landing page (slice `landing`)

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-44 | The landing page shall explain Draftlet and link to the editor and the source repository. | M |
| FR-45 | It shall contain a working demo editor with Write/Split/Read modes and export, loaded lazily so that the page is readable before the editor code arrives. | S |
| FR-46 | It shall present the features as keyboard-navigable tabs. | C |

---

## 4. External interface requirements

| ID | Requirement |
| --- | --- |
| IR-01 | **User interface.** Two entry points: `/index.html` (landing) and `/app/index.html` (editor). Interface text is English, sentence case, plain and specific. |
| IR-02 | **Storage interface.** `localStorage` keys: `draftlet.library.v1` (library JSON), `draftlet.welcomed`, `draftlet.theme`, `draftlet.mode`, `draftlet.sidebar`. |
| IR-03 | **File interface.** Exports use the browser download flow with MIME types `text/markdown;charset=utf-8` and `text/html;charset=utf-8`. |
| IR-04 | **Hardware.** Keyboard, pointer, or touch. No other hardware is used. |
| IR-05 | **Network.** None, except images referenced inside drafts, which the browser loads as for any web page. |

---

## 5. Non-functional requirements

| ID | Category | Requirement | How it is verified |
| --- | --- | --- | --- |
| NFR-01 | Privacy | No draft content, identifier or usage data leaves the browser. | Code review; no network code; HTML export test asserts no outside URLs. |
| NFR-02 | Security | Content from a draft reaches the DOM only through the sanitizing renderer. | Unit tests on `renderMarkdown` and `Preview`; contributing guidelines. |
| NFR-03 | Reliability | No more than ~450 ms of typing can be lost by a crash; nothing is lost by closing or hiding the tab. | `useLibrary` tests (debounce, page hide). |
| NFR-04 | Reliability | Corrupt or partial stored data never prevents start-up. | `library` model tests. |
| NFR-05 | Accessibility | Every control is keyboard reachable, has an accessible name and a visible focus style; menus support arrow keys and Escape; dialogs are modal; live regions announce saves and toasts. Target: WCAG 2.2 AA. | Component tests query by role and name; manual check. |
| NFR-06 | Accessibility | Motion respects `prefers-reduced-motion`. | CSS review. |
| NFR-07 | Performance | Typing stays responsive in documents of several thousand lines (deferred preview rendering, CodeMirror virtualised view). | Manual check. |
| NFR-08 | Performance | The landing page does not load the CodeMirror bundle until the demo is needed. | Build output inspection. |
| NFR-09 | Portability | The build runs from any path on any static host. | `base: './'` in the Vite configuration; preview build. |
| NFR-10 | Responsiveness | Usable from 320 px wide; the compact layout starts at 820 px. | Component test for the compact layout; manual check on a phone. |
| NFR-11 | Maintainability | Features live in vertical slices with a public `index.ts`; slices do not import each other's internals. | [ADR-0002](../adr/0002-vertical-slice-architecture.md); review. |
| NFR-12 | Maintainability | Every slice has co-located unit tests; `npm test` passes before merge. | CI / pre-merge checks. |
| NFR-13 | Size | New runtime dependencies need a stated reason. | Contributing guidelines. |

---

## 6. Data requirements

### 6.1 Logical data model

```ts
interface Library {
  version: 1;               // schema version, part of the storage key
  docs: DraftDoc[];
  activeId: string | null;  // the open live draft, if any
}

interface DraftDoc {
  id: string;               // UUID where available
  title: string;            // 1–120 characters
  content: string;          // Markdown source
  createdAt: number;        // ms since epoch
  updatedAt: number;        // ms since epoch
  deletedAt: number | null; // set while in Recently deleted
}
```

| ID | Requirement |
| --- | --- |
| DR-01 | The library is stored as a single JSON value under `draftlet.library.v1`. A future incompatible format uses a new key. |
| DR-02 | Items missing a string `id`, `title` or `content`, or a numeric `createdAt` or `updatedAt`, are dropped on load. |
| DR-03 | `activeId` always points to a live draft or is `null`. |
| DR-04 | Stored data is not encrypted. The interface does not claim otherwise. |
| DR-05 | Clearing site data removes all drafts. The README and landing page say so. |

---

## 7. Verification

| Level | Tool | Location | Command |
| --- | --- | --- | --- |
| Unit (models, hooks) | Vitest | `src/**/model/__tests__`, `src/**/hooks/__tests__` | `npm test` |
| Component (UI) | Vitest + Testing Library + jsdom | `src/**/ui/__tests__` | `npm test` |
| Screen (composed pages) | Vitest + Testing Library | `src/app/editor/__tests__`, `src/features/landing/ui/__tests__` | `npm test` |
| End-to-end smoke | Playwright (Chromium) | `e2e/smoke.cjs` | `npm run build && npm run preview`, then `npm run test:e2e` |
| Static checks | TypeScript strict | whole `src/` | `npm run typecheck` |

---

## 8. Appendix: traceability matrix

| Requirement(s) | Implemented in | Verified by |
| --- | --- | --- |
| FR-01 – FR-02, FR-13 – FR-17 | `features/drafts/hooks/useLibrary.ts` | `features/drafts/hooks/__tests__/useLibrary.test.ts` |
| FR-03, FR-06 – FR-11, FR-18, DR-01 – DR-03 | `features/drafts/model/library.ts` | `features/drafts/model/__tests__/library.test.ts` |
| FR-04, FR-05, FR-11 | `features/drafts/ui/Sidebar.tsx`, `TrashRow.tsx` | `Sidebar.test.tsx`, `TrashRow.test.tsx` |
| FR-06 | `features/drafts/ui/TitleField.tsx` | `TitleField.test.tsx` |
| FR-12 | `features/drafts/ui/EmptyState.tsx` | `EmptyState.test.tsx`, `EditorApp.test.tsx` |
| FR-15 | `features/drafts/ui/SaveIndicator.tsx`, `model/saveErrors.ts` | `SaveIndicator.test.tsx`, `helpers.test.ts` |
| FR-19 – FR-23 | `features/editing/` | `MarkdownEditor.test.tsx`, `Toolbar.test.tsx`, `commands.test.ts` |
| FR-24 – FR-28, NFR-02 | `features/preview/` | `markdown.test.ts`, `Preview.test.tsx` |
| FR-30 – FR-33, NFR-01 | `features/export/` | `export.test.ts`, `exportDraft.test.ts`, `ExportMenu.test.tsx`, `EditorApp.test.tsx` |
| FR-34 – FR-39 | `features/view-preferences/` | `viewMode.test.ts`, `useViewPreferences.test.ts`, `ModeSwitch.test.tsx`, `ThemeToggle.test.tsx` |
| FR-36, FR-40 – FR-42 | `features/shortcuts/` | `shortcuts.test.ts`, `useGlobalShortcuts.test.ts`, `ShortcutsDialog.test.tsx` |
| FR-43 | `features/stats/` | `stats.test.ts` |
| FR-44 – FR-46 | `features/landing/` | `Landing.test.tsx` |
| NFR-05, NFR-10 | `shared/ui/`, `app/editor/EditorApp.tsx` | `Popover.test.tsx`, `Toasts.test.tsx`, `EditorApp.test.tsx` |
