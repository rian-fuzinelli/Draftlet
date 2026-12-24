import { describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import type { EditorView } from '@codemirror/view';
import { MarkdownEditor } from '../MarkdownEditor';

function renderEditor(props: Partial<Parameters<typeof MarkdownEditor>[0]> = {}) {
  let view: EditorView | null = null;
  const onView = vi.fn((v: EditorView | null) => {
    if (v) view = v;
  });
  const utils = render(<MarkdownEditor label="Markdown source of Notes" initialValue="# Notes" onView={onView} className="editor" {...props} />);
  return { ...utils, onView, view: () => view! };
}

describe('MarkdownEditor', () => {
  it('shows the initial text in a labelled, spell-checked editor', () => {
    renderEditor();
    const content = screen.getByRole('textbox', { name: 'Markdown source of Notes' });
    expect(content).toHaveTextContent('# Notes');
    expect(content).toHaveAttribute('spellcheck', 'true');
  });

  it('hands out its view, and takes it back when unmounted', () => {
    const { onView, unmount } = renderEditor();
    expect(onView).toHaveBeenCalledWith(expect.objectContaining({ state: expect.anything() }));
    unmount();
    expect(onView).toHaveBeenLastCalledWith(null);
  });

  it('reports every change of the text', () => {
    const onChange = vi.fn();
    const { view } = renderEditor({ onChange });
    act(() => view().dispatch({ changes: { from: 7, insert: '\n\nMore' } }));
    expect(onChange).toHaveBeenCalledWith('# Notes\n\nMore');
  });

  it('uses the latest onChange without rebuilding the editor', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender, view } = renderEditor({ onChange: first });
    const before = view();
    rerender(<MarkdownEditor label="Markdown source of Notes" initialValue="# Notes" onChange={second} />);
    act(() => before.dispatch({ changes: { from: 0, insert: 'x' } }));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalled();
  });

  it('shows a placeholder when empty', () => {
    renderEditor({ initialValue: '', placeholder: 'Start here' });
    expect(screen.getByText('Start here')).toBeInTheDocument();
  });

  it('takes focus when asked', () => {
    const { view } = renderEditor({ autoFocus: true });
    expect(view().hasFocus).toBe(true);
  });
});
