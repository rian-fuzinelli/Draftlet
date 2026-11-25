import type { DraftDoc } from './library';

/** The first meaningful line of a draft, stripped of Markdown, for list previews. */
export function excerpt(doc: Pick<DraftDoc, 'title' | 'content'>): string {
  const line = doc.content
    .split('\n')
    .map((l) => l.replace(/^[#>\-*\d.\s`|]+/, '').replace(/[*_~`]/g, '').trim())
    .find((l) => l && l !== doc.title);
  return line ?? 'Empty';
}
