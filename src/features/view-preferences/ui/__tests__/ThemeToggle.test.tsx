import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeToggle } from '../ThemeToggle';

describe('ThemeToggle', () => {
  it('offers the dark theme on day paper', async () => {
    const onToggle = vi.fn();
    render(<ThemeToggle theme="paper" onToggle={onToggle} />);
    const button = screen.getByRole('button', { name: 'Switch to dark theme' });
    expect(button).toHaveAttribute('data-tip', 'Night paper');
    await userEvent.click(button);
    expect(onToggle).toHaveBeenCalled();
  });

  it('offers the light theme on night paper', () => {
    render(<ThemeToggle theme="night" onToggle={() => {}} />);
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toHaveAttribute('data-tip', 'Day paper');
  });
});
