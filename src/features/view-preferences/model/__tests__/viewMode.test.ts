import { describe, expect, it } from 'vitest';
import { editingMode, effectiveMode, otherTheme, toggledPreviewMode } from '../viewMode';

describe('effectiveMode', () => {
  it('turns Split into Write on narrow screens only', () => {
    expect(effectiveMode('split', true)).toBe('write');
    expect(effectiveMode('split', false)).toBe('split');
    expect(effectiveMode('read', true)).toBe('read');
  });
});

describe('toggledPreviewMode', () => {
  it.each([
    ['read', false, 'split'],
    ['read', true, 'write'],
    ['split', false, 'write'],
    ['write', false, 'split'],
    ['write', true, 'read'],
  ] as const)('from %s (compact: %s) goes to %s', (from, compact, to) => {
    expect(toggledPreviewMode(from, compact)).toBe(to);
  });
});

describe('editingMode', () => {
  it('leaves Read so the writer can type', () => {
    expect(editingMode('read', false)).toBe('split');
    expect(editingMode('read', true)).toBe('write');
    expect(editingMode('write', false)).toBe('write');
  });
});

describe('otherTheme', () => {
  it('flips between day and night', () => {
    expect(otherTheme('paper')).toBe('night');
    expect(otherTheme('night')).toBe('paper');
  });
});
