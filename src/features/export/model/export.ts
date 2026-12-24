import { renderMarkdown } from '../../preview/model/markdown';

/** A file-system friendly name: "Trip notes: Lisbon" → "trip-notes-lisbon". */
export function fileSlug(title: string): string {
  const slug = title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || 'draft';
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Reading styles baked into every HTML export. No external requests. */
const EXPORT_CSS = `
:root{color-scheme:light dark;--bg:#fbfaf6;--fg:#252823;--muted:#6c6e65;--line:#e2e0d6;--code:#f1efe7;--link:#47657f;--mark:#f6e8c4}
@media (prefers-color-scheme:dark){:root{--bg:#1d1f1b;--fg:#ebe9df;--muted:#9a9c91;--line:#34372f;--code:#262923;--link:#a7c0d8;--mark:#4a4129}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.7 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:42rem;margin:0 auto;padding:4rem 1.25rem 6rem}
h1,h2,h3,h4,h5,h6{line-height:1.25;margin:2em 0 .6em;font-weight:650;letter-spacing:-.01em}
h1{font-size:2.2rem;margin-top:0}h2{font-size:1.6rem}h3{font-size:1.25rem}
p,ul,ol,blockquote,pre,table{margin:0 0 1.1em}
a{color:var(--link);text-underline-offset:.15em}
img{max-width:100%;height:auto;border-radius:6px}
blockquote{margin-left:0;padding:.2em 1.1em;border-left:3px solid var(--line);color:var(--muted)}
code{font:.88em/1.5 ui-monospace,"SF Mono",Menlo,Consolas,monospace;background:var(--code);padding:.12em .35em;border-radius:4px}
pre{background:var(--code);padding:1rem 1.1rem;border-radius:8px;overflow:auto}
pre code{background:none;padding:0;font-size:.85em}
table{border-collapse:collapse;width:100%;display:block;overflow-x:auto}
th,td{border:1px solid var(--line);padding:.45em .75em;text-align:left}
th{background:var(--code)}
hr{border:0;border-top:1px solid var(--line);margin:2.5em 0}
mark{background:var(--mark);color:inherit}
input[type=checkbox]{margin-right:.4em}
.hljs-keyword,.hljs-selector-tag,.hljs-built_in{color:#8a5a9b}.hljs-string,.hljs-attr{color:#4d6a50}
.hljs-comment{color:var(--muted);font-style:italic}.hljs-number,.hljs-literal{color:#a5582f}.hljs-title,.hljs-name{color:#47657f}
footer{margin-top:4rem;color:var(--muted);font-size:.8rem}
`;

/** A complete, standalone HTML document: open it anywhere, no internet needed. */
export function toStandaloneHtml(title: string, markdown: string): string {
  const body = renderMarkdown(markdown);
  const safeTitle = escapeHtml(title);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="Draftlet">
<title>${safeTitle}</title>
<style>${EXPORT_CSS.trim()}</style>
</head>
<body>
<main>
${body}
<footer>Written in Draftlet.</footer>
</main>
</body>
</html>
`;
}

/** Hands a file to the browser's download flow. */
export function downloadFile(filename: string, contents: string, mime: string): void {
  const blob = new Blob([contents], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type ExportFormat = 'md' | 'html';

export function exportDraft(title: string, markdown: string, format: ExportFormat): string {
  const name = `${fileSlug(title)}.${format}`;
  if (format === 'md') downloadFile(name, markdown, 'text/markdown');
  else downloadFile(name, toStandaloneHtml(title, markdown), 'text/html');
  return name;
}
