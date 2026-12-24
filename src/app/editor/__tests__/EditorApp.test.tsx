import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider } from '../../../shared/ui/Toasts';
import { EditorApp } from '../EditorApp';
import { STORAGE_KEY, loadLibrary } from '../../../features/drafts';
import { WELCOME_TITLE } from '../../../shared/content/samples';
import { mockMatchMedia } from '../../../test/factories';

function renderApp() {
  return render(
    <ToastProvider>
      <EditorApp />
    </ToastProvider>,
  );
}

const draftNames = () =>
  within(screen.getByRole('navigation', { name: 'Drafts' }))
    .queryAllByRole('button', { name: /min ago|just now/ })
    .map((b) => b.querySelector('.doclist__name')?.textContent);

describe('EditorApp (editor screen)', () => {
  it('opens the welcome draft on a first visit', async () => {
    renderApp();
    expect(screen.getByRole('textbox', { name: 'Draft title' })).toHaveValue(WELCOME_TITLE);
    expect(screen.getByRole('textbox', { name: `Markdown source of ${WELCOME_TITLE}` })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 1, name: WELCOME_TITLE })).toBeInTheDocument();
    expect(document.title).toBe(`${WELCOME_TITLE} / Draftlet`);
    expect(screen.getByRole('toolbar', { name: 'Formatting' })).toBeInTheDocument();
  });

  it('shows word, character and reading-time counts', () => {
    renderApp();
    const status = screen.getByRole('contentinfo');
    expect(status).toHaveTextContent(/\d+ words/);
    expect(status).toHaveTextContent(/characters/);
    expect(status).toHaveTextContent(/min read/);
    expect(status).toHaveTextContent(/Saved locally/);
  });

  it('creates a new draft from the sidebar', async () => {
    renderApp();
    await userEvent.click(screen.getByRole('button', { name: 'New draft' }));
    expect(screen.getByRole('textbox', { name: 'Draft title' })).toHaveValue('Untitled draft');
    expect(draftNames()).toEqual(expect.arrayContaining(['Untitled draft', WELCOME_TITLE]));
  });

  it('renames the draft from the title field', async () => {
    renderApp();
    const title = screen.getByRole('textbox', { name: 'Draft title' });
    await userEvent.clear(title);
    await userEvent.type(title, 'Grocery list{Enter}');
    expect(draftNames()).toContain('Grocery list');
    expect(document.title).toBe('Grocery list / Draftlet');
  });

  it('deletes a draft with an undo, and shows the empty state', async () => {
    renderApp();
    await userEvent.click(screen.getByRole('button', { name: `More for ${WELCOME_TITLE}` }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(screen.getByRole('heading', { name: 'A blank page, ready when you are.' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Moved Welcome to Draftlet to Recently deleted.');
    expect(screen.getByRole('contentinfo')).toHaveTextContent('0 drafts');

    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('textbox', { name: 'Draft title' })).toHaveValue(WELCOME_TITLE);
  });

  it('switches between Write, Split and Read', async () => {
    const { container } = renderApp();
    const workspace = () => container.querySelector('.workspace')!;
    expect(workspace()).toHaveClass('workspace--split');
    await userEvent.click(screen.getByRole('radio', { name: 'Read' }));
    expect(workspace()).toHaveClass('workspace--read');
    expect(screen.queryByRole('toolbar', { name: 'Formatting' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: 'Write' }));
    expect(workspace()).toHaveClass('workspace--write');
  });

  it('toggles the theme', async () => {
    renderApp();
    await userEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }));
    expect(document.documentElement.dataset.theme).toBe('night');
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
  });

  it('hides and shows the drafts sidebar', async () => {
    const { container } = renderApp();
    await userEvent.click(screen.getByRole('button', { name: 'Hide drafts' }));
    expect(container.querySelector('.shell')).not.toHaveClass('has-sidebar');
    await userEvent.click(screen.getByRole('button', { name: 'Show drafts' }));
    expect(container.querySelector('.shell')).toHaveClass('has-sidebar');
  });

  it('exports the draft and says where it went', async () => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    renderApp();
    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    await userEvent.click(screen.getByRole('menuitem', { name: /Markdown/ }));
    expect(screen.getByRole('status')).toHaveTextContent('welcome-to-draftlet.md is on its way to your downloads.');
  });

  it('opens the shortcuts sheet from the button and the keyboard', async () => {
    renderApp();
    await userEvent.click(screen.getByRole('button', { name: 'Keyboard shortcuts' }));
    expect(screen.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await userEvent.keyboard('{Control>}/{/Control}');
    expect(screen.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeInTheDocument();
  });

  it('saves on Ctrl+S and confirms it', async () => {
    renderApp();
    await userEvent.keyboard('{Control>}s{/Control}');
    expect(screen.getByRole('status')).toHaveTextContent('Saved in this browser.');
    expect(loadLibrary(localStorage).docs).toHaveLength(1);
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
  });

  it('starts a new draft with Alt+N', async () => {
    renderApp();
    await userEvent.keyboard('{Alt>}n{/Alt}');
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Draft title' })).toHaveValue('Untitled draft'));
  });

  it('uses one pane at a time on a phone, with the drafts in a drawer', async () => {
    mockMatchMedia((q) => q.includes('max-width'));
    const { container } = renderApp();
    expect(container.querySelector('.shell')).toHaveClass('is-compact');
    expect(container.querySelector('.workspace')).toHaveClass('workspace--write');
    expect(screen.queryByRole('radio', { name: 'Split' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show drafts' }));
    expect(screen.getByRole('button', { name: 'Close drafts' })).toBeInTheDocument();
  });
});
