import { describe, expect, it } from 'vitest';
import { plural, textStats } from '../stats';

describe('textStats', () => {
  it('counts words, not Markdown punctuation', () => {
    expect(textStats('# Hello **world**\n\n- one\n- two').words).toBe(4);
    expect(textStats('[a link](https://example.com)').words).toBe(2);
    expect(textStats('').words).toBe(0);
  });
});

describe('plural', () => {
  it('uses the singular only for exactly one', () => {
    expect(plural(1, 'word')).toBe('1 word');
    expect(plural(0, 'word')).toBe('0 words');
    expect(plural(3, 'entry', 'entries')).toBe('3 entries');
  });
});
