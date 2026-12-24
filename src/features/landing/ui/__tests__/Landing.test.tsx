import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Landing } from '../Landing';
import { APP_PATH, REPO_URL } from '../../../../shared/config';

describe('Landing (home screen)', () => {
  it('leads with the promise and a way into the editor', () => {
    render(<Landing />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Less setup/);
    const ctas = screen.getAllByRole('link', { name: /Open editor|Start writing/ });
    expect(ctas.length).toBeGreaterThan(0);
    for (const link of ctas) expect(link).toHaveAttribute('href', APP_PATH);
  });

  it('links to the source code', () => {
    render(<Landing />);
    const github = screen.getAllByRole('link', { name: /GitHub/ });
    expect(github.length).toBeGreaterThan(0);
    for (const link of github) expect(link.getAttribute('href')).toContain(REPO_URL);
  });

  it('has a skip link and labelled sections', () => {
    render(<Landing />);
    expect(screen.getByRole('link', { name: /skip/i })).toHaveAttribute('href', '#main');
    expect(screen.getByRole('navigation', { name: 'Sections' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Three steps. That is the whole manual.' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'What’s in the notebook' })).toBeInTheDocument();
  });

  it('moves between feature tabs with the arrow keys', async () => {
    render(<Landing />);
    const tablist = screen.getByRole('tablist', { name: 'Features' });
    const tabs = within(tablist).getAllByRole('tab');
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    tabs[0].focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toBeInTheDocument();
  });

  it('loads the live demo editor', async () => {
    render(<Landing />);
    expect(await screen.findByRole('radiogroup', { name: 'Demo view' }, { timeout: 5000 })).toBeInTheDocument();
  });

  it('exports the demo draft from the "Simple exports" page', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    render(<Landing />);
    await userEvent.click(screen.getByRole('tab', { name: /Simple exports/ }));
    const menu = screen.getByRole('group', { name: 'Export the demo draft' });
    await userEvent.click(within(menu).getAllByRole('button')[0]);
    expect(click).toHaveBeenCalled();
  });
});
