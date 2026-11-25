import type { DraftDoc, Library } from '../features/drafts';

let seq = 0;

/** A draft with sensible defaults; override any field. */
export function makeDoc(overrides: Partial<DraftDoc> = {}): DraftDoc {
  seq += 1;
  const now = Date.now();
  return {
    id: `doc-${seq}`,
    title: `Draft ${seq}`,
    content: `# Draft ${seq}\n\nSome words.`,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    ...overrides,
  };
}

/** A fake `MediaQueryList` for stubbing `window.matchMedia`. */
export function mediaQueryList(query: string, matches: boolean): MediaQueryList {
  return {
    matches,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  };
}

/** Makes every media query match (or not) for the rest of the test. */
export function mockMatchMedia(matches: (query: string) => boolean) {
  window.matchMedia = (query: string) => mediaQueryList(query, matches(query));
}

/** A library holding `docs`, with the first live one active unless told otherwise. */
export function makeLibrary(docs: DraftDoc[], activeId?: string | null): Library {
  return {
    version: 1,
    docs,
    activeId: activeId === undefined ? (docs.find((d) => d.deletedAt === null)?.id ?? null) : activeId,
  };
}
