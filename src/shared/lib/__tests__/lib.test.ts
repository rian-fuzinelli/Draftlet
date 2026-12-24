import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { relativeTime } from '../relativeTime';
import { readPref, writePref } from '../preferences';
import { useMediaQuery } from '../useMediaQuery';
import { mediaQueryList } from '../../../test/factories';

describe('relativeTime', () => {
  const now = new Date('2026-06-15T12:00:00Z').getTime();
  const ago = (ms: number) => relativeTime(now - ms, now);

  it('describes recent moments in plain words', () => {
    expect(ago(10_000)).toBe('just now');
    expect(ago(5 * 60_000)).toBe('5 min ago');
    expect(ago(3 * 3_600_000)).toBe('3 h ago');
    expect(ago(24 * 3_600_000)).toBe('yesterday');
    expect(ago(3 * 24 * 3_600_000)).toBe('3 days ago');
  });

  it('falls back to a date after a week', () => {
    expect(ago(30 * 24 * 3_600_000)).toBe('May 16');
  });
});

describe('preferences', () => {
  it('reads back what was written, if allowed', () => {
    writePref('k', 'night');
    expect(readPref('k', ['paper', 'night'], 'paper')).toBe('night');
  });

  it('ignores unknown values and missing keys', () => {
    writePref('k', 'purple');
    expect(readPref('k', ['paper', 'night'], 'paper')).toBe('paper');
    expect(readPref('missing', ['a'], 'a')).toBe('a');
  });

  it('never throws when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => writePref('k', 'v')).not.toThrow();
    expect(readPref('k', ['v'], 'v')).toBe('v');
  });
});

describe('useMediaQuery', () => {
  it('follows the media query as it changes', () => {
    let listener: (() => void) | undefined;
    let matches = false;
    window.matchMedia = (query: string) => ({
      ...mediaQueryList(query, matches),
      get matches() {
        return matches;
      },
      addEventListener: (_: string, fn: () => void) => {
        listener = fn;
      },
    }) as unknown as MediaQueryList;

    const { result } = renderHook(() => useMediaQuery('(max-width: 820px)'));
    expect(result.current).toBe(false);
    matches = true;
    act(() => listener?.());
    expect(result.current).toBe(true);
  });
});
