import { describe, expect, it } from 'vitest';
import { fileSlug, toStandaloneHtml } from '../export';

describe('export', () => {
  it('makes file-system friendly names', () => {
    expect(fileSlug('Trip notes: Lisbon, café!')).toBe('trip-notes-lisbon-cafe');
    expect(fileSlug('???')).toBe('draft');
  });

  it('builds a standalone HTML page', () => {
    const html = toStandaloneHtml('A <title>', '# Hi\n\n<script>x</script>');
    expect(html.startsWith('<!doctype html>')).toBe(true);
    expect(html).toContain('<title>A &lt;title&gt;</title>');
    expect(html).toContain('<style>');
    expect(html).toContain('<h1');
    expect(html).not.toContain('<script');
    expect(html).not.toMatch(/https?:\/\/(?!example)/); // no outside requests
  });
});
