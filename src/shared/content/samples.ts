/** The first draft a new visitor sees. It doubles as a Markdown cheat sheet. */
export const WELCOME_TITLE = 'Welcome to Draftlet';

export const WELCOME_DOC = `# Welcome to Draftlet

This is a draft. Edit it, delete it, or press **New draft** and start fresh.
Everything you type is saved in *this browser*, as you type.

## What Markdown looks like here

You can write **bold**, *italic*, ~~struck out~~ and \`inline code\`.
Links look like [this one](https://commonmark.org/help/).

> A tiny place for your thoughts.

- Lists start with a dash
- Or a star, if you prefer
  - Indent to nest

1. Numbered lists
2. Count for you

### A code block

\`\`\`js
function greet(name) {
  return \`Hello, \${name}!\`;
}
\`\`\`

### A table

| Shortcut | Does |
| --- | --- |
| Ctrl/⌘ + B | Bold |
| Ctrl/⌘ + I | Italic |
| Ctrl/⌘ + K | Link |

---

When you're done, use **Export** to take it with you as \`.md\` or \`.html\`.
`;

/** The short draft shown inside the landing page's live demo. */
export const DEMO_DOC = `# Grocery list for a novel

Things my main character would buy:

- **oat milk**, the expensive one
- a notebook with *dotted* pages
- ~~coffee~~ more coffee

> She never finished a list. She just wrote new ones.

\`chapter-03.md\` is due on Friday.
`;
