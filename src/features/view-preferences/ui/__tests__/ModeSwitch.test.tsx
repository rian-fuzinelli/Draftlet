import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ModeSwitch } from '../ModeSwitch';

describe('ModeSwitch', () => {
  it('offers Write, Split and Read as a radio group', () => {
    render(<ModeSwitch mode="split" compact={false} onChange={() => {}} />);
    const group = screen.getByRole('radiogroup', { name: 'View' });
    expect(group).toBeInTheDocument();
    expect(screen.getAllByRole('radio').map((r) => r.getAttribute('aria-label'))).toEqual(['Write', 'Split', 'Read']);
    expect(screen.getByRole('radio', { name: 'Split' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Write' })).toHaveAttribute('aria-checked', 'false');
  });

  it('drops Split and calls Read "Preview" on narrow screens', () => {
    render(<ModeSwitch mode="write" compact onChange={() => {}} />);
    expect(screen.queryByRole('radio', { name: 'Split' })).not.toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Preview' })).toBeInTheDocument();
  });

  it('reports the chosen mode', async () => {
    const onChange = vi.fn();
    render(<ModeSwitch mode="split" compact={false} onChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Read' }));
    expect(onChange).toHaveBeenCalledWith('read');
  });
});
