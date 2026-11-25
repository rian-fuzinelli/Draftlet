import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TitleField } from '../TitleField';

function renderField(value = 'Trip notes') {
  const onCommit = vi.fn();
  const utils = render(<TitleField value={value} onCommit={onCommit} />);
  const input = screen.getByRole('textbox', { name: 'Draft title' });
  return { ...utils, input, onCommit };
}

describe('TitleField', () => {
  it('shows the current title with an accessible label', () => {
    const { input } = renderField();
    expect(input).toHaveValue('Trip notes');
    expect(input).toHaveAttribute('maxLength', '120');
  });

  it('commits on Enter', async () => {
    const { input, onCommit } = renderField();
    await userEvent.clear(input);
    await userEvent.type(input, 'Lisbon{Enter}');
    expect(onCommit).toHaveBeenCalledWith('Lisbon');
    expect(input).not.toHaveFocus();
  });

  it('commits on blur', async () => {
    const { input, onCommit } = renderField();
    await userEvent.type(input, '!');
    await userEvent.tab();
    expect(onCommit).toHaveBeenCalledWith('Trip notes!');
  });

  it('restores the old title on Escape', async () => {
    const { input, onCommit } = renderField();
    await userEvent.type(input, ' and more{Escape}');
    expect(input).toHaveValue('Trip notes');
    await userEvent.tab();
    expect(onCommit).toHaveBeenCalledWith('Trip notes');
  });

  it('does not accept an empty title', async () => {
    const { input, onCommit } = renderField();
    await userEvent.clear(input);
    await userEvent.tab();
    expect(onCommit).not.toHaveBeenCalled();
    expect(input).toHaveValue('Trip notes');
  });

  it('follows a title changed elsewhere', () => {
    const { rerender, onCommit } = renderField();
    rerender(<TitleField value="Renamed" onCommit={onCommit} />);
    expect(screen.getByRole('textbox')).toHaveValue('Renamed');
  });
});
