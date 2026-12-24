import { describe, expect, it, vi } from 'vitest';
import { fireEvent, renderHook } from '@testing-library/react';
import { useGlobalShortcuts, type ShortcutHandlers } from '../useGlobalShortcuts';

function handlers(): ShortcutHandlers {
  return { save: vi.fn(), newDraft: vi.fn(), togglePreview: vi.fn(), toggleHelp: vi.fn() };
}

describe('useGlobalShortcuts', () => {
  it('runs the matching handler and stops the browser default', () => {
    const h = handlers();
    renderHook(() => useGlobalShortcuts(h, false));
    const event = new KeyboardEvent('keydown', { key: 's', ctrlKey: true, cancelable: true });
    window.dispatchEvent(event);
    expect(h.save).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it('catches shortcuts pressed inside a focused field', () => {
    const h = handlers();
    renderHook(() => useGlobalShortcuts(h, false));
    const input = document.body.appendChild(document.createElement('input'));
    fireEvent.keyDown(input, { key: 'n', code: 'KeyN', altKey: true });
    expect(h.newDraft).toHaveBeenCalled();
    input.remove();
  });

  it('leaves other keys alone', () => {
    const h = handlers();
    renderHook(() => useGlobalShortcuts(h, false));
    const event = new KeyboardEvent('keydown', { key: 'a', cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    for (const fn of Object.values(h)) expect(fn).not.toHaveBeenCalled();
  });

  it('always calls the latest handlers and stops listening when unmounted', () => {
    const first = handlers();
    const second = handlers();
    const { rerender, unmount } = renderHook(({ h }) => useGlobalShortcuts(h, false), { initialProps: { h: first } });
    rerender({ h: second });
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '/', ctrlKey: true }));
    expect(first.toggleHelp).not.toHaveBeenCalled();
    expect(second.toggleHelp).toHaveBeenCalledTimes(1);
    unmount();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '/', ctrlKey: true }));
    expect(second.toggleHelp).toHaveBeenCalledTimes(1);
  });
});
