import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExportMenu } from '../ExportMenu';

describe('ExportMenu', () => {
  it.each([
    ['Markdown', 'md'],
    ['HTML page', 'html'],
  ] as const)('exports as %s', async (label, format) => {
    const onExport = vi.fn();
    render(<ExportMenu onExport={onExport} />);
    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    expect(screen.getByText('Download this draft as')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: new RegExp(label) }));
    expect(onExport).toHaveBeenCalledWith(format);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('cannot be opened without a draft', () => {
    render(<ExportMenu onExport={() => {}} disabled />);
    expect(screen.getByRole('button', { name: 'Export' })).toBeDisabled();
  });
});
