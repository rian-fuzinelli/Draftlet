import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Keys, ShortcutsDialog } from '../ShortcutsDialog';
import { SHORTCUTS } from '../../model/shortcuts';

describe('ShortcutsDialog', () => {
  it('stays closed until asked', () => {
    render(<ShortcutsDialog open={false} onClose={() => {}} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens as a modal listing every shortcut', () => {
    render(<ShortcutsDialog open onClose={() => {}} />);
    const dialog = screen.getByRole('dialog', { name: 'Keyboard shortcuts' });
    expect(dialog).toHaveAttribute('open');
    expect(screen.getAllByRole('row')).toHaveLength(SHORTCUTS.length);
    expect(screen.getByText('Show or hide the preview')).toBeInTheDocument();
  });

  it('closes from its close button', async () => {
    const onClose = vi.fn();
    render(<ShortcutsDialog open onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalled();
  });

  it('closes when the parent says so', () => {
    const { rerender } = render(<ShortcutsDialog open onClose={() => {}} />);
    rerender(<ShortcutsDialog open={false} onClose={() => {}} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('Keys', () => {
  it('renders each key as <kbd>', () => {
    const { container } = render(<Keys keys={['Ctrl', 'Shift', 'P']} />);
    expect([...container.querySelectorAll('kbd')].map((k) => k.textContent)).toEqual(['Ctrl', 'Shift', 'P']);
  });
});
