// Preview slice: Markdown to sanitized HTML, and the component that shows it.
// Code that only needs the renderer (no React, no prose styles) may import
// `./model/markdown` directly; see ADR-0002 in the README.
export { Preview } from './ui/Preview';
export { renderMarkdown, firstHeading, supportedCodeLanguages } from './model/markdown';
