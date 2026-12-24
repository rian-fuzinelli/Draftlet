import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useLibrary } from '../useLibrary';
import { STORAGE_KEY, activeDoc, createDoc, liveDocs, loadLibrary, updateContent } from '../../model/library';
import { WELCOME_TITLE } from '../../../../shared/content/samples';

const stored = () => loadLibrary(localStorage);

describe('useLibrary', () => {
  it('opens with the welcome draft on a first visit and stores it', () => {
    const { result } = renderHook(() => useLibrary());
    expect(activeDoc(result.current.library)?.title).toBe(WELCOME_TITLE);
    expect(result.current.saveState.kind).toBe('saved');
    expect(stored().docs).toHaveLength(1);
  });

  it('stays empty on a later visit after everything was deleted', () => {
    localStorage.setItem('draftlet.welcomed', '1');
    const { result } = renderHook(() => useLibrary());
    expect(result.current.library.docs).toHaveLength(0);
  });

  it('saves a moment after a change', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useLibrary());
    const id = result.current.library.activeId!;
    act(() => result.current.update((lib) => updateContent(lib, id, 'hello')));
    expect(result.current.saveState.kind).toBe('saving');
    expect(activeDoc(stored())?.content).not.toBe('hello');
    act(() => vi.advanceTimersByTime(500));
    expect(result.current.saveState.kind).toBe('saved');
    expect(activeDoc(stored())?.content).toBe('hello');
  });

  it('saves at once on request', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useLibrary());
    act(() => result.current.update((lib) => createDoc(lib).library));
    let outcome;
    act(() => {
      outcome = result.current.saveNow();
    });
    expect(outcome).toEqual({ ok: true });
    expect(liveDocs(stored())).toHaveLength(2);
  });

  it('flushes unsaved changes when the page is hidden', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useLibrary());
    const id = result.current.library.activeId!;
    act(() => result.current.update((lib) => updateContent(lib, id, 'last words')));
    act(() => {
      window.dispatchEvent(new Event('pagehide'));
    });
    expect(activeDoc(stored())?.content).toBe('last words');
  });

  it('reports a full storage', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useLibrary());
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    act(() => result.current.update((lib) => createDoc(lib).library));
    act(() => vi.advanceTimersByTime(500));
    expect(result.current.saveState).toEqual({ kind: 'error', reason: 'quota' });
  });

  it('takes the library from another tab and bumps the revision', () => {
    const { result } = renderHook(() => useLibrary());
    const other = createDoc(stored(), { title: 'From another tab' }).library;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(other));
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
    });
    expect(activeDoc(result.current.library)?.title).toBe('From another tab');
    expect(result.current.revision).toBe(1);
  });
});
