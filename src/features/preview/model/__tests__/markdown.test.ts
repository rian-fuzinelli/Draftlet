import { describe, expect, it } from 'vitest';
import { firstHeading, renderMarkdown } from '../markdown';

describe('renderMarkdown', () => {
  it('renders the GitHub-flavoured basics', () => {
    const html = renderMarkdown(
      '# Title\n\n**b** *i* ~~s~~ `c` [l](https://example.com)\n\n- a\n\n1. b\n\n> q\n\n| a | b |\n| - | - |\n| 1 | 2 |\n\n---\n\n![alt](img.png)',
    );
    for (const tag of ['<h1', '<strong>', '<em>', '<del>', '<code>', '<a ', '<ul>', '<ol>', '<blockquote>', '<table>', '<hr>', '<img ']) {
      expect(html).toContain(tag);
    }
  });

  it('highlights known code languages and escapes unknown ones', () => {
    expect(renderMarkdown('```js\nconst a = 1;\n```')).toContain('hljs-keyword');
    expect(renderMarkdown('```nope\n<b>x</b>\n```')).toContain('&lt;b&gt;');
  });

  it('removes scripts, event handlers and javascript: links', () => {
    const html = renderMarkdown('<script>alert(1)</script><img src=x onerror=alert(1)>\n\n[x](javascript:alert(1))\n\n<iframe src="https://e.com"></iframe>');
    expect(html).not.toMatch(/<script|onerror|javascript:|<iframe/i);
  });

  it('opens external links in a new tab without opener access', () => {
    expect(renderMarkdown('[x](https://example.com)')).toContain('rel="noopener noreferrer"');
    expect(renderMarkdown('[x](#top)')).not.toContain('target=');
  });

  it('keeps task list checkboxes', () => {
    expect(renderMarkdown('- [x] done\n- [ ] todo')).toMatch(/<input[^>]*checked[^>]*type="checkbox"|<input[^>]*type="checkbox"[^>]*checked/);
  });
});

describe('firstHeading', () => {
  it('finds the first heading', () => {
    expect(firstHeading('intro\n\n## Second  \n# First')).toBe('Second');
    expect(firstHeading('no headings')).toBeNull();
  });
});
