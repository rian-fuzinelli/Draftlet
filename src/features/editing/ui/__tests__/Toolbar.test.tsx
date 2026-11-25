import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EditorState, EditorSelection } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { Toolbar } from '../Toolbar';

function makeView(doc: string, from: number, to = from) {
  return new EditorView({
    parent: document.body,
    state: EditorState.create({ doc, selection: EditorSelection.single(from, to) }),
  });
}

describe('Toolbar', () => {
  it('is a labelled toolbar with every formatting action', () => {
    render(<Toolbar view={null} />);
    const bar = screen.getByRole('toolbar', { name: 'Formatting' });
    expect(bar.querySelectorAll('button')).toHaveLength(15);
    expect(screen.getByRole('button', { name: 'Bold (Ctrl+B)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Table' })).toBeInTheDocument();
  });

  it('is disabled until the editor is ready', () => {
    render(<Toolbar view={null} />);
    for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled();
  });

  it('can be disabled on purpose', () => {
    const view = makeView('x', 0);
    render(<Toolbar view={view} disabled />);
    expect(screen.getByRole('button', { name: 'Heading 1' })).toBeDisabled();
    view.destroy();
  });

  it('formats the selection in the editor', async () => {
    const view = makeView('make this loud', 5, 9);
    render(<Toolbar view={view} />);
    await userEvent.click(screen.getByRole('button', { name: 'Bold (Ctrl+B)' }));
    expect(view.state.doc.toString()).toBe('make **this** loud');
    view.destroy();
  });

  it('turns the current line into a heading', async () => {
    const view = makeView('Title', 2);
    render(<Toolbar view={view} />);
    await userEvent.click(screen.getByRole('button', { name: 'Heading 2' }));
    expect(view.state.doc.toString()).toBe('## Title');
    view.destroy();
  });
});
