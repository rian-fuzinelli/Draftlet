# Contributing to Draftlet

Thanks for wanting to help. Draftlet is deliberately small, so the most useful contributions keep it that way: bug fixes, accessibility improvements, clearer wording, better Markdown rendering, and polish.

## Before you start

- **Open an issue first** for anything bigger than a bug fix, so we can agree on the idea before you spend time on it.
- **Things Draftlet will not add:** a backend, accounts, cloud sync, analytics or tracking, paid services, or features that need a server. Local-first and static is the point.
- **New dependencies** need a good reason. If a few lines of code can do the job, prefer the few lines.

## Setting up

```bash
npm install
npm run dev
```

The landing page is at `/` and the editor at `/app/`.

## Making a change

1. Create a branch from `main`.
2. Keep the change focused. One fix or feature per pull request.
3. Run the checks:

   ```bash
   npm run typecheck
   npm test
   npm run build && npm run preview   # in one terminal
   npm run test:e2e                   # in another
   ```

4. If you changed something visible, add a before/after screenshot to the pull request, in both the light and the dark theme, and check a phone-sized window (around 390 px wide).
5. Describe what changed and why in the pull request.

## Code guidelines

- **TypeScript, strict.** No `any` unless there is no alternative, and then explain why in a comment.
- **Vertical slices.** Put a feature's code in its slice under `src/features/<slice>/`: pure logic in `model/`, hooks in `hooks/`, components and their CSS in `ui/`. Export what other code needs from the slice's `index.ts`, and import other slices only through theirs (pure `model/` code is the one exception). Generic code with no knowledge of drafts goes in `src/shared/`. Pages in `src/app/` only compose slices. See [ADR-0002](docs/adr/0002-vertical-slice-architecture.md).
- **Tests sit next to the code** in a `__tests__/` folder. Model code needs unit tests; components need behavioural tests that query by role and accessible name. See [ADR-0007](docs/adr/0007-testing-strategy.md).
- **Requirements and decisions.** If you change behaviour, update the [SRS](docs/requirements/SRS.md). If you change an architectural rule, add an [ADR](docs/adr/README.md).
- **Styling uses the tokens** in `src/shared/styles/tokens.css`. Do not introduce new colors without a reason; each accent has one job (sage for Draftlet and saved state, blue for rules and links, clay for the margin line and handwritten notes, yellow for highlights).
- **Everything rendered from a draft goes through `renderMarkdown`**, which sanitizes it. Never put user content into the page another way.
- **Motion is quiet** and must respect `prefers-reduced-motion`.
- **Accessibility:** every control is reachable by keyboard, has a visible focus style and an accessible name.

## Writing guidelines

Interface text is plain and specific: sentence case, active voice, no marketing language. Buttons say what they do ("Export", "Restore"), and messages say what happened and what to do next. Do not claim anything the code does not do (for example, drafts are not encrypted, so nothing should say they are).

## Reporting bugs

Please include your browser and operating system, what you did, what you expected, and what happened. If the bug is about rendering, include the Markdown that triggers it.

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
