import { EditorSelection, type ChangeSpec } from '@codemirror/state';
import type { EditorView } from '@codemirror/view';

/**
 * Formatting commands. Each returns true so it can be used directly in a
 * CodeMirror keymap, and each keeps the editor focused.
 */

/** Wraps (or unwraps) every selection with a marker such as `**`. */
export function toggleWrap(view: EditorView, marker: string, placeholder = 'text'): boolean {
  const { state } = view;
  const tr = state.changeByRange((range) => {
    const text = state.sliceDoc(range.from, range.to);
    const before = state.sliceDoc(range.from - marker.length, range.from);
    const after = state.sliceDoc(range.to, range.to + marker.length);

    // Already wrapped from the outside: remove the markers.
    if (before === marker && after === marker) {
      return {
        changes: [
          { from: range.from - marker.length, to: range.from, insert: '' },
          { from: range.to, to: range.to + marker.length, insert: '' },
        ],
        range: EditorSelection.range(range.from - marker.length, range.to - marker.length),
      };
    }
    // Selection includes the markers: remove them.
    if (text.length >= marker.length * 2 && text.startsWith(marker) && text.endsWith(marker)) {
      const inner = text.slice(marker.length, text.length - marker.length);
      return {
        changes: { from: range.from, to: range.to, insert: inner },
        range: EditorSelection.range(range.from, range.from + inner.length),
      };
    }
    const content = text || placeholder;
    return {
      changes: { from: range.from, to: range.to, insert: `${marker}${content}${marker}` },
      range: EditorSelection.range(range.from + marker.length, range.from + marker.length + content.length),
    };
  });
  view.dispatch(state.update(tr, { scrollIntoView: true, userEvent: 'input.format' }));
  view.focus();
  return true;
}

/**
 * Toggles a line prefix (`# `, `> `, `- `, `1. `) on every selected line.
 * Heading prefixes replace each other instead of stacking.
 */
export function toggleLinePrefix(view: EditorView, prefix: string): boolean {
  const { state } = view;
  const changes: ChangeSpec[] = [];
  const seen = new Set<number>();
  const isHeading = /^#{1,6} $/.test(prefix);
  const isOrdered = prefix === '1. ';
  let lineIndex = 0;

  for (const range of state.selection.ranges) {
    const first = state.doc.lineAt(range.from).number;
    const last = state.doc.lineAt(range.to).number;
    const lines = [];
    for (let n = first; n <= last; n++) if (!seen.has(n)) lines.push(state.doc.line(n));
    const pattern = isHeading ? /^#{1,6} / : isOrdered ? /^\d+\. / : new RegExp(`^${escapeRe(prefix)}`);
    const allHave = lines.every((l) => (isHeading ? l.text.startsWith(prefix) : pattern.test(l.text)));

    for (const line of lines) {
      seen.add(line.number);
      const existing = line.text.match(pattern)?.[0] ?? '';
      if (allHave) {
        changes.push({ from: line.from, to: line.from + existing.length, insert: '' });
      } else {
        lineIndex += 1;
        const insert = isOrdered ? `${lineIndex}. ` : prefix;
        changes.push({ from: line.from, to: line.from + existing.length, insert });
      }
    }
  }
  view.dispatch({ changes, userEvent: 'input.format', scrollIntoView: true });
  view.focus();
  return true;
}

function escapeRe(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Inserts `[text](url)`, selecting the url so it can be typed straight away. */
export function insertLink(view: EditorView, image = false): boolean {
  const { state } = view;
  const tr = state.changeByRange((range) => {
    const text = state.sliceDoc(range.from, range.to);
    const looksLikeUrl = /^https?:\/\/\S+$/.test(text);
    const label = looksLikeUrl ? (image ? 'image description' : 'link text') : text || (image ? 'image description' : 'link text');
    const url = looksLikeUrl ? text : 'https://';
    const bang = image ? '!' : '';
    const insert = `${bang}[${label}](${url})`;
    const labelStart = range.from + bang.length + 1;
    // Select whatever still needs typing: the url when text was selected,
    // otherwise the label.
    const selectUrl = Boolean(text) && !looksLikeUrl;
    const from = selectUrl ? labelStart + label.length + 2 : labelStart;
    const to = from + (selectUrl ? url.length : label.length);
    return { changes: { from: range.from, to: range.to, insert }, range: EditorSelection.range(from, to) };
  });
  view.dispatch(state.update(tr, { scrollIntoView: true, userEvent: 'input.format' }));
  view.focus();
  return true;
}

/** Inserts a block on its own lines, with blank lines around it. */
export function insertBlock(view: EditorView, block: string, selectInside?: [number, number]): boolean {
  const { state } = view;
  const range = state.selection.main;
  const line = state.doc.lineAt(range.from);
  const atLineStart = range.from === line.from && line.text.trim() === '';
  const lead = atLineStart ? (line.number > 1 && state.doc.line(line.number - 1).text.trim() ? '\n' : '') : '\n\n';
  const insert = `${lead}${block}\n`;
  const start = range.from + lead.length;
  view.dispatch({
    changes: { from: range.from, to: range.to, insert },
    selection: selectInside
      ? EditorSelection.range(start + selectInside[0], start + selectInside[1])
      : EditorSelection.cursor(start + block.length + 1),
    scrollIntoView: true,
    userEvent: 'input.format',
  });
  view.focus();
  return true;
}

export function insertCodeBlock(view: EditorView): boolean {
  const selected = view.state.sliceDoc(view.state.selection.main.from, view.state.selection.main.to);
  const body = selected || 'code';
  return insertBlock(view, '```\n' + body + '\n```', [4, 4 + body.length]);
}

export function insertTable(view: EditorView): boolean {
  const table = '| Column | Column |\n| --- | --- |\n| Cell | Cell |';
  return insertBlock(view, table, [2, 8]);
}

export function insertRule(view: EditorView): boolean {
  return insertBlock(view, '---');
}

export type FormatAction =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'bold'
  | 'italic'
  | 'strike'
  | 'code'
  | 'link'
  | 'image'
  | 'ul'
  | 'ol'
  | 'quote'
  | 'codeblock'
  | 'table'
  | 'rule';

export function runFormat(view: EditorView, action: FormatAction): boolean {
  switch (action) {
    case 'h1':
      return toggleLinePrefix(view, '# ');
    case 'h2':
      return toggleLinePrefix(view, '## ');
    case 'h3':
      return toggleLinePrefix(view, '### ');
    case 'bold':
      return toggleWrap(view, '**', 'bold text');
    case 'italic':
      return toggleWrap(view, '*', 'italic text');
    case 'strike':
      return toggleWrap(view, '~~', 'struck text');
    case 'code':
      return toggleWrap(view, '`', 'code');
    case 'link':
      return insertLink(view);
    case 'image':
      return insertLink(view, true);
    case 'ul':
      return toggleLinePrefix(view, '- ');
    case 'ol':
      return toggleLinePrefix(view, '1. ');
    case 'quote':
      return toggleLinePrefix(view, '> ');
    case 'codeblock':
      return insertCodeBlock(view);
    case 'table':
      return insertTable(view);
    case 'rule':
      return insertRule(view);
  }
}
