import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TrashRow } from '../TrashRow';
import { makeDoc } from '../../../../test/factories';

function renderRow() {
  const onRestore = vi.fn();
  const onPurge = vi.fn();
  const doc = makeDoc({ id: 'z', title: 'Old idea', deletedAt: Date.now() });
  render(
    <ul>
      <TrashRow doc={doc} onRestore={onRestore} onPurge={onPurge} />
    </ul>,
  );
  return { onRestore, onPurge };
}

describe('TrashRow', () => {
  it('restores the draft', async () => {
    const { onRestore } = renderRow();
    await userEvent.click(screen.getByRole('button', { name: 'Restore' }));
    expect(onRestore).toHaveBeenCalledWith('z');
  });

  it('asks before deleting forever', async () => {
    const { onPurge } = renderRow();
    await userEvent.click(screen.getByRole('button', { name: 'Delete Old idea forever' }));
    expect(onPurge).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Delete forever' }));
    expect(onPurge).toHaveBeenCalledWith('z');
  });

  it('can back out of deleting forever', async () => {
    const { onPurge } = renderRow();
    await userEvent.click(screen.getByRole('button', { name: 'Delete Old idea forever' }));
    await userEvent.click(screen.getByRole('button', { name: 'Keep' }));
    expect(onPurge).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Restore' })).toBeInTheDocument();
  });
});
