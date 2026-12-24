import { describe, expect, it, vi } from 'vitest';
import { exportDraft } from '../export';

describe('exportDraft', () => {
  it('downloads the Markdown source under a tidy file name', () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const blobs: Blob[] = [];
    vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
      blobs.push(blob as Blob);
      return 'blob:test';
    });
    expect(exportDraft('Trip notes', '# Trip', 'md')).toBe('trip-notes.md');
    expect(click).toHaveBeenCalledTimes(1);
    expect(blobs[0].type).toBe('text/markdown;charset=utf-8');
  });

  it('downloads an HTML page', () => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const blobs: Blob[] = [];
    vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
      blobs.push(blob as Blob);
      return 'blob:test';
    });
    expect(exportDraft('Trip notes', '# Trip', 'html')).toBe('trip-notes.html');
    expect(blobs[0].type).toBe('text/html;charset=utf-8');
  });
});
