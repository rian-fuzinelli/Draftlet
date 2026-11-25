import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Sidebar, type SidebarProps } from '../Sidebar';
import { makeDoc, makeLibrary } from '../../../../test/factories';

function renderSidebar(overrides: Partial<SidebarProps> = {}) {
  const older = makeDoc({ id: 'a', title: 'Shopping', content: '# Shopping\n\n- eggs', updatedAt: Date.now() - 10 * 60_000 });
  const newer = makeDoc({ id: 'b', title: 'Trip notes', content: 'Pack socks' });
  const trashed = makeDoc({ id: 'c', title: 'Old idea', deletedAt: Date.now() });
  const props: SidebarProps = {
    library: makeLibrary([older, newer, trashed], 'a'),
    onOpen: vi.fn(),
    onNew: vi.fn(),
    onRename: vi.fn(),
    onDuplicate: vi.fn(),
    onDelete: vi.fn(),
    onRestore: vi.fn(),
    onPurge: vi.fn(),
    ...overrides,
  };
  render(<Sidebar {...props} />);
  return props;
}

describe('Sidebar', () => {
  it('lists live drafts, newest first, with time and excerpt', () => {
    renderSidebar();
    const nav = screen.getByRole('navigation', { name: 'Drafts' });
    const items = within(nav).getAllByRole('button', { name: /^(Shopping|Trip notes)/ });
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Trip notes');
    expect(items[0]).toHaveTextContent('just now');
    expect(items[0]).toHaveTextContent('Pack socks');
    expect(items[1]).toHaveTextContent('10 min ago');
    expect(items[1]).toHaveTextContent('eggs');
    expect(screen.queryByText('Old idea')).not.toBeInTheDocument();
  });

  it('marks the open draft as current', () => {
    renderSidebar();
    expect(screen.getByRole('button', { name: /^Shopping/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: /^Trip notes/ })).not.toHaveAttribute('aria-current');
  });

  it('opens a draft and starts a new one', async () => {
    const props = renderSidebar();
    await userEvent.click(screen.getByRole('button', { name: /^Trip notes/ }));
    expect(props.onOpen).toHaveBeenCalledWith('b');
    await userEvent.click(screen.getByRole('button', { name: 'New draft' }));
    expect(props.onNew).toHaveBeenCalled();
  });

  it.each([
    ['Rename', 'onRename'],
    ['Duplicate', 'onDuplicate'],
    ['Delete', 'onDelete'],
  ] as const)('runs %s from the draft menu', async (label, handler) => {
    const props = renderSidebar();
    await userEvent.click(screen.getByRole('button', { name: 'More for Trip notes' }));
    await userEvent.click(screen.getByRole('menuitem', { name: label }));
    expect(props[handler]).toHaveBeenCalledWith('b');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('shows Recently deleted on demand, with restore', async () => {
    const props = renderSidebar();
    const toggle = screen.getByRole('button', { name: /Recently deleted/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveTextContent('1');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Deleted drafts are kept here for 30 days.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Restore' }));
    expect(props.onRestore).toHaveBeenCalledWith('c');
  });

  it('opens Recently deleted by itself when no live drafts are left', () => {
    renderSidebar({ library: makeLibrary([makeDoc({ id: 'x', title: 'Gone', deletedAt: Date.now() })], null) });
    expect(screen.getByText('Gone')).toBeInTheDocument();
    expect(screen.getByText(/No drafts\. Press Alt\+N/)).toBeInTheDocument();
  });

  it('has no trash button when nothing is deleted', () => {
    renderSidebar({ library: makeLibrary([makeDoc()]) });
    expect(screen.queryByRole('button', { name: /Recently deleted/ })).not.toBeInTheDocument();
  });

  it('offers a close button only when it is a drawer', async () => {
    const onClose = vi.fn();
    renderSidebar({ onClose });
    await userEvent.click(screen.getByRole('button', { name: 'Close drafts' }));
    expect(onClose).toHaveBeenCalled();
  });

  it('says where drafts are stored', () => {
    renderSidebar();
    expect(screen.getByText('Stored only in this browser.')).toBeInTheDocument();
  });
});
