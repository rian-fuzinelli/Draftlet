import { useEffect, useRef } from 'react';
import { EditorState } from '@codemirror/state';
import {
  EditorView,
  drawSelection,
  highlightActiveLine,
  keymap,
  placeholder as placeholderExt,
  type KeyBinding,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { HighlightStyle, syntaxHighlighting, indentOnInput, bracketMatching } from '@codemirror/language';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { tags as t } from '@lezer/highlight';
import { runFormat } from '../model/commands';

/** Markdown syntax colors, all taken from the design tokens. */
const draftletHighlight = HighlightStyle.define([
  { tag: t.heading1, fontWeight: '700', fontSize: '1.32em', color: 'var(--ink)' },
  { tag: t.heading2, fontWeight: '680', fontSize: '1.16em', color: 'var(--ink)' },
  { tag: [t.heading3, t.heading4, t.heading5, t.heading6], fontWeight: '650', color: 'var(--ink)' },
  { tag: t.strong, fontWeight: '700' },
  { tag: t.emphasis, fontStyle: 'italic' },
  { tag: t.strikethrough, textDecoration: 'line-through', color: 'var(--muted)' },
  { tag: t.link, color: 'var(--blue-ink)', textDecoration: 'underline' },
  { tag: t.url, color: 'var(--blue-ink)' },
  { tag: t.monospace, fontFamily: 'var(--font-mono)', color: 'var(--ink-soft)' },
  { tag: t.quote, color: 'var(--muted)', fontStyle: 'italic' },
  { tag: [t.processingInstruction, t.meta], color: 'var(--line-strong)' },
  { tag: t.contentSeparator, color: 'var(--clay)' },
  { tag: t.list, color: 'var(--sage-ink)' },
  { tag: [t.keyword, t.operator], color: 'var(--sage-ink)' },
  { tag: [t.string, t.special(t.string)], color: 'var(--blue-ink)' },
  { tag: t.comment, color: 'var(--muted)', fontStyle: 'italic' },
  { tag: [t.number, t.bool], color: 'var(--clay-ink)' },
]);

const draftletTheme = EditorView.theme({
  '&': {
    height: '100%',
    fontSize: 'var(--editor-size, 15px)',
    color: 'var(--ink)',
    backgroundColor: 'transparent',
  },
  '.cm-scroller': {
    fontFamily: 'var(--font-mono)',
    lineHeight: '1.75',
    overflow: 'auto',
  },
  '.cm-content': {
    padding: 'var(--editor-pad-y, 28px) 0 40vh',
    caretColor: 'var(--clay)',
    maxWidth: 'var(--editor-measure, 68ch)',
  },
  '.cm-line': { padding: '0 var(--editor-pad-x, 32px)' },
  '&.cm-focused': { outline: 'none' },
  '.cm-cursor, .cm-dropCursor': { borderLeft: '2px solid var(--clay)' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
    backgroundColor: 'var(--marker-wash) !important',
  },
  '.cm-activeLine': { backgroundColor: 'color-mix(in srgb, var(--rule) 45%, transparent)' },
  '.cm-placeholder': { color: 'var(--muted)', fontStyle: 'italic' },
  '.cm-matchingBracket': { backgroundColor: 'var(--sage-wash)', outline: 'none' },
});

export interface MarkdownEditorProps {
  initialValue: string;
  onChange?: (value: string) => void;
  onView?: (view: EditorView | null) => void;
  onScrollRatio?: (ratio: number) => void;
  placeholder?: string;
  label: string;
  autoFocus?: boolean;
  className?: string;
}

/**
 * A CodeMirror 6 editor tuned for Markdown. It is uncontrolled: give it a
 * React `key` per document so each draft gets its own undo history.
 */
export function MarkdownEditor({
  initialValue,
  onChange,
  onView,
  onScrollRatio,
  placeholder = 'Start with a thought…',
  label,
  autoFocus,
  className,
}: MarkdownEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  // Keep callbacks fresh without rebuilding the editor.
  const callbacks = useRef({ onChange, onScrollRatio });
  callbacks.current = { onChange, onScrollRatio };

  useEffect(() => {
    if (!host.current) return;
    const formatKeys: KeyBinding[] = [
      { key: 'Mod-b', run: (v) => runFormat(v, 'bold') },
      { key: 'Mod-i', run: (v) => runFormat(v, 'italic') },
      { key: 'Mod-k', run: (v) => runFormat(v, 'link') },
      { key: 'Mod-Shift-x', run: (v) => runFormat(v, 'strike') },
      { key: 'Mod-e', run: (v) => runFormat(v, 'code') },
    ];
    const view = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: initialValue,
        extensions: [
          history(),
          drawSelection(),
          highlightActiveLine(),
          indentOnInput(),
          bracketMatching(),
          EditorView.lineWrapping,
          markdown({ base: markdownLanguage }),
          syntaxHighlighting(draftletHighlight),
          draftletTheme,
          placeholderExt(placeholder),
          keymap.of([...formatKeys, indentWithTab, ...defaultKeymap, ...historyKeymap]),
          EditorView.contentAttributes.of({ 'aria-label': label, spellcheck: 'true', autocapitalize: 'sentences' }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) callbacks.current.onChange?.(update.state.doc.toString());
          }),
          EditorView.domEventHandlers({
            scroll: (_event, v) => {
              const el = v.scrollDOM;
              const max = el.scrollHeight - el.clientHeight;
              callbacks.current.onScrollRatio?.(max > 0 ? el.scrollTop / max : 0);
            },
          }),
        ],
      }),
    });
    onView?.(view);
    if (autoFocus) view.focus();
    return () => {
      onView?.(null);
      view.destroy();
    };
    // The editor is created once per mount; see the component docs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} className={className} />;
}
