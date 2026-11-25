# ADR-0005: Render with marked and sanitize everything with DOMPurify

- **Status:** Accepted
- **Date:** 2026-11-25
- **Related requirements:** FR-24 – FR-28, FR-31, NFR-02

## Context

The preview and the HTML export show HTML built from text the writer typed or pasted. Markdown allows raw HTML, so a pasted snippet could contain scripts or event handlers. The preview must also be fast enough to update on every keystroke.

## Options considered

1. **marked + DOMPurify.** marked is fast and supports GFM; DOMPurify is the de facto HTML sanitizer.
2. **markdown-it.** Similar speed and a richer plugin system; would still need DOMPurify.
3. **remark/rehype (unified).** Very flexible AST pipeline, with `rehype-sanitize`; heavier and slower for live preview.
4. **Render Markdown to React elements** (for example `react-markdown`). Avoids `innerHTML`, but is slower on large documents and still needs care with raw HTML.

## Decision

We will render with `marked` (GFM on), highlight code with a dozen bundled `highlight.js` languages, and pass all output through `DOMPurify` (HTML profile), which removes scripts, event handlers, `javascript:` URLs and iframes, with `style`, `form`, `button`, `textarea` and `select` also forbidden. Task-list checkboxes are kept. A DOMPurify hook gives external links `target="_blank"` and `rel="noopener noreferrer"`. `renderMarkdown` is the **only** way draft content reaches the DOM; the preview uses it with `dangerouslySetInnerHTML`, and the HTML export embeds its output.

## Consequences

- One small, well-tested function guards against script injection.
- Unknown code languages are escaped rather than highlighted; adding a language is a one-line change that grows the bundle.
- Any new place that displays draft content must call `renderMarkdown`. This is stated in the contributing guidelines.
