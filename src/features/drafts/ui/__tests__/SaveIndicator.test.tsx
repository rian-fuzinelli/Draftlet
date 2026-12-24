import { describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { SaveIndicator } from '../SaveIndicator';

describe('SaveIndicator', () => {
  it('says when a save is in progress', () => {
    render(<SaveIndicator state={{ kind: 'saving' }} />);
    expect(screen.getByText('Saving…')).toHaveClass('save--saving');
  });

  it('says when the draft was saved, and keeps that current', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-15T12:00:00Z'));
    render(<SaveIndicator state={{ kind: 'saved', at: Date.now() }} />);
    expect(screen.getByText('Saved locally just now')).toHaveAttribute('aria-live', 'polite');
    act(() => vi.advanceTimersByTime(3 * 60_000));
    expect(screen.getByText('Saved locally 3 min ago')).toBeInTheDocument();
  });

  it('explains a failed save', () => {
    render(<SaveIndicator state={{ kind: 'error', reason: 'quota' }} />);
    const note = screen.getByText('Not saved');
    expect(note).toHaveClass('save--error');
    expect(note).toHaveAttribute('title', expect.stringContaining('storage for Draftlet is full'));
  });
});
