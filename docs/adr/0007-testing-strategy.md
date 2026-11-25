# ADR-0007: Test slices with Vitest and Testing Library, co-located

- **Status:** Accepted
- **Date:** 2026-11-25
- **Related requirements:** NFR-12, and the verification column of every requirement

## Context

Before this decision only the framework-free logic (library, Markdown, export, stats) had unit tests. Components and the editor screen were checked only by a Playwright smoke test, which needs a downloaded browser and a running server, so it is not run on every change.

## Options considered

1. **More end-to-end tests only.** Highest fidelity, but slow, and they need a browser binary.
2. **Snapshot tests of components.** Cheap to write, but they break on any markup change and do not describe behaviour.
3. **Behavioural component tests with Testing Library on jsdom.** Fast, run with the existing Vitest set-up, and query the UI the way users and assistive technology do (by role and accessible name).

## Decision

We will test at three levels, all with Vitest:

| Level | What | Where |
| --- | --- | --- |
| Model | Pure functions | `features/<slice>/model/__tests__/` |
| Hook / component | One hook or component in isolation | `features/<slice>/{hooks,ui}/__tests__/`, `shared/**/__tests__/` |
| Screen | A whole page composed from slices | `app/editor/__tests__/`, `features/landing/ui/__tests__/` |

Tests use `@testing-library/react`, `@testing-library/user-event` and `@testing-library/jest-dom`. Queries prefer `getByRole` with an accessible name, so tests double as accessibility checks. Shared set-up (`src/test/setup.ts`) clears storage between tests and polyfills what jsdom lacks (`matchMedia`, `<dialog>` modal methods, `Range` geometry for CodeMirror, object URLs). Factories in `src/test/factories.ts` build drafts and libraries.

The Playwright smoke test (`e2e/smoke.cjs`) stays as a final check against a real browser.

## Consequences

- Every slice has tests next to its code; moving or deleting a slice moves its tests with it.
- jsdom does no layout, so scroll syncing and visual details are covered only by the smoke test and manual checks.
- The polyfills must be kept in step with jsdom; remove them when jsdom implements the APIs.
