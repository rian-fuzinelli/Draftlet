import { describe, expect, it } from 'vitest';
import { excerpt } from '../excerpt';
import { saveErrorText } from '../saveErrors';

describe('excerpt', () => {
  it('skips the title and strips Markdown', () => {
    expect(excerpt({ title: 'Trip', content: '# Trip\n\n> **Pack** `socks`' })).toBe('Pack socks');
  });

  it('says Empty for an empty draft', () => {
    expect(excerpt({ title: 'Blank', content: '' })).toBe('Empty');
    expect(excerpt({ title: 'Only', content: '# Only' })).toBe('Empty');
  });
});

describe('saveErrorText', () => {
  it('tells the writer what went wrong and what to do', () => {
    expect(saveErrorText('quota')).toMatch(/full.*Export/);
    expect(saveErrorText('unavailable')).toMatch(/blocking local storage.*Export/);
  });
});
