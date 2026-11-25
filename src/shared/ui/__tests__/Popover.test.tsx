import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Popover } from '../Popover';
import { MenuItem } from '../MenuItem';

function Menu({ onPick = () => {} }: { onPick?: (choice: string) => void }) {
  return (
    <>
      <button>Outside</button>
      <Popover
        trigger={({ toggle, ...aria }) => (
          <button onClick={toggle} {...aria}>
            Open
          </button>
        )}
      >
        {(close) => (
          <>
            <MenuItem onClick={() => (close(), onPick('one'))}>One</MenuItem>
            <MenuItem onClick={() => (close(), onPick('two'))} hint=".2" tone="danger">
              Two
            </MenuItem>
          </>
        )}
      </Popover>
    </>
  );
}

describe('Popover', () => {
  it('is closed until the trigger is pressed', async () => {
    render(<Menu />);
    const trigger = screen.getByRole('button', { name: 'Open' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('focuses the first item and moves with the arrow keys, wrapping around', async () => {
    render(<Menu />);
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    const [one, two] = screen.getAllByRole('menuitem');
    expect(one).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(two).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(one).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(two).toHaveFocus();
  });

  it('closes after a choice and runs it', async () => {
    const onPick = vi.fn();
    render(<Menu onPick={onPick} />);
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await userEvent.click(screen.getByRole('menuitem', { name: /Two/ }));
    expect(onPick).toHaveBeenCalledWith('two');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    render(<Menu />);
    const trigger = screen.getByRole('button', { name: 'Open' });
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('closes on a click outside', async () => {
    render(<Menu />);
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await userEvent.click(screen.getByRole('button', { name: 'Outside' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});

describe('MenuItem', () => {
  it('shows its hint and tone', async () => {
    render(<Menu />);
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    const two = screen.getByRole('menuitem', { name: /Two/ });
    expect(two).toHaveClass('menuitem--danger');
    expect(two).toHaveTextContent('.2');
  });
});
