import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useViewPreferences } from '../useViewPreferences';
import { MODE_KEY, SIDEBAR_KEY, THEME_KEY } from '../../model/viewMode';
import { mockMatchMedia } from '../../../../test/factories';

describe('useViewPreferences', () => {
  it('starts in Split, light theme, sidebar open', () => {
    const { result } = renderHook(() => useViewPreferences(false));
    expect(result.current.effectiveMode).toBe('split');
    expect(result.current.theme).toBe('paper');
    expect(result.current.sidebarOpen).toBe(true);
    expect(document.documentElement.dataset.theme).toBe('paper');
  });

  it('follows a dark system theme until one is picked', () => {
    mockMatchMedia((q) => q.includes('dark'));
    const { result } = renderHook(() => useViewPreferences(false));
    expect(result.current.theme).toBe('night');
  });

  it('remembers the mode, theme and sidebar', () => {
    const { result } = renderHook(() => useViewPreferences(false));
    act(() => result.current.setMode('read'));
    act(() => result.current.toggleTheme());
    act(() => result.current.toggleSidebar());
    expect(localStorage.getItem(MODE_KEY)).toBe('read');
    expect(localStorage.getItem(THEME_KEY)).toBe('night');
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe('closed');
    expect(document.documentElement.dataset.theme).toBe('night');

    const again = renderHook(() => useViewPreferences(false));
    expect(again.result.current.mode).toBe('read');
    expect(again.result.current.theme).toBe('night');
    expect(again.result.current.sidebarOpen).toBe(false);
  });

  it('shows Write instead of Split on narrow screens', () => {
    const { result } = renderHook(() => useViewPreferences(true));
    expect(result.current.mode).toBe('split');
    expect(result.current.effectiveMode).toBe('write');
    act(() => result.current.togglePreview());
    expect(result.current.effectiveMode).toBe('read');
  });

  it('leaves Read when the writer needs to type', () => {
    const { result } = renderHook(() => useViewPreferences(false));
    act(() => result.current.setMode('read'));
    act(() => result.current.ensureEditing());
    expect(result.current.effectiveMode).toBe('split');
  });
});
