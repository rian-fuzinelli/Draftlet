import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EmptyState } from '../EmptyState';

describe('EmptyState', () => {
  it('invites a new draft', async () => {
    const onNew = vi.fn();
    render(<EmptyState onNew={onNew} hasTrash={false} onShowDrafts={() => {}} />);
    expect(screen.getByRole('heading', { name: 'A blank page, ready when you are.' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'New draft' }));
    expect(onNew).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Open Recently deleted' })).not.toBeInTheDocument();
  });

  it('points to Recently deleted when there is something in it', async () => {
    const onShowDrafts = vi.fn();
    render(<EmptyState onNew={() => {}} hasTrash onShowDrafts={onShowDrafts} />);
    await userEvent.click(screen.getByRole('button', { name: 'Open Recently deleted' }));
    expect(onShowDrafts).toHaveBeenCalled();
  });
});
