# ADR-0003: Store drafts locally in `localStorage`, with no backend

- **Status:** Accepted (to be revisited when the planned sync API is designed)
- **Date:** 2026-11-25
- **Related requirements:** C-1, FR-13 – FR-18, NFR-01, NFR-03, NFR-04, DR-01 – DR-05

## Context

Draftlet's promise is "open it, write, export, leave": no accounts, nothing uploaded, nothing to set up. Drafts must survive reloads and closed tabs. The app must be hostable as static files.

## Options considered

1. **`localStorage`.** Synchronous, universally available, simple to reason about; about 5 MB per site, strings only.
2. **IndexedDB.** Larger quota and asynchronous, but a more complex API and more code for a library that is typically well under 1 MB.
3. **A backend with accounts.** Enables sync across devices, but contradicts the product's promise and needs hosting, authentication and data protection.
4. **File System Access API.** Real files on disk, but not available in all browsers (notably Firefox and mobile Safari).

## Decision

We will keep the whole library as one JSON value in `localStorage` under a versioned key (`draftlet.library.v1`). All library operations are pure functions (`library in → library out`); only `loadLibrary` and `saveLibrary` touch storage. The `useLibrary` hook debounces saves (about 450 ms), flushes on page hide, reports failures, and listens for `storage` events from other tabs.

## Consequences

- No server, no privacy policy beyond "it stays in your browser", trivial hosting.
- Drafts do not sync between browsers or devices, are lost if site data is cleared, and are not encrypted. The interface and README say so plainly.
- Storage is limited to roughly 5 MB; a full store is reported with advice to export.
- The pure model is easy to test without a browser.
- A future backend API (planned) will need a new ADR covering sync, conflict resolution and authentication. It should be optional, so the local-first behaviour remains the default.
