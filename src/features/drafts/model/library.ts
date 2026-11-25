/**
 * The document library: every draft lives in one JSON value in the
 * browser's localStorage. Nothing here talks to a network.
 *
 * The functions below are pure (library in → library out) so they are easy
 * to test; `loadLibrary` and `saveLibrary` are the only places that touch
 * storage.
 */

export interface DraftDoc {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  /** Set when the draft is in "Recently deleted". */
  deletedAt: number | null;
}

export interface Library {
  version: 1;
  docs: DraftDoc[];
  activeId: string | null;
}

export const STORAGE_KEY = 'draftlet.library.v1';
/** Deleted drafts are kept this long before they are removed for good. */
export const TRASH_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;

export type SaveResult = { ok: true } | { ok: false; reason: 'quota' | 'unavailable' };

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function emptyLibrary(): Library {
  return { version: 1, docs: [], activeId: null };
}

function isDoc(value: unknown): value is DraftDoc {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.title === 'string' &&
    typeof v.content === 'string' &&
    typeof v.createdAt === 'number' &&
    typeof v.updatedAt === 'number'
  );
}

/** Reads the library, dropping anything malformed instead of crashing. */
export function loadLibrary(storage: Storage | null, now = Date.now()): Library {
  if (!storage) return emptyLibrary();
  let raw: string | null = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return emptyLibrary();
  }
  if (!raw) return emptyLibrary();
  try {
    const parsed = JSON.parse(raw) as Partial<Library>;
    const docs = (Array.isArray(parsed.docs) ? parsed.docs : [])
      .filter(isDoc)
      .map((d) => ({ ...d, deletedAt: typeof d.deletedAt === 'number' ? d.deletedAt : null }))
      .filter((d) => d.deletedAt === null || now - d.deletedAt < TRASH_DAYS * DAY);
    const activeId =
      typeof parsed.activeId === 'string' && docs.some((d) => d.id === parsed.activeId && !d.deletedAt)
        ? parsed.activeId
        : (liveDocs({ version: 1, docs, activeId: null })[0]?.id ?? null);
    return { version: 1, docs, activeId };
  } catch {
    return emptyLibrary();
  }
}

export function saveLibrary(storage: Storage | null, library: Library): SaveResult {
  if (!storage) return { ok: false, reason: 'unavailable' };
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(library));
    return { ok: true };
  } catch (error) {
    const name = error instanceof DOMException ? error.name : '';
    return { ok: false, reason: name.includes('Quota') ? 'quota' : 'unavailable' };
  }
}

/** Drafts that are not deleted, most recently edited first. */
export function liveDocs(library: Library): DraftDoc[] {
  return library.docs.filter((d) => d.deletedAt === null).sort((a, b) => b.updatedAt - a.updatedAt);
}

export function trashedDocs(library: Library): DraftDoc[] {
  return library.docs
    .filter((d) => d.deletedAt !== null)
    .sort((a, b) => (b.deletedAt ?? 0) - (a.deletedAt ?? 0));
}

export function activeDoc(library: Library): DraftDoc | null {
  return library.docs.find((d) => d.id === library.activeId && d.deletedAt === null) ?? null;
}

export function untitledName(library: Library): string {
  const taken = new Set(library.docs.map((d) => d.title));
  if (!taken.has('Untitled draft')) return 'Untitled draft';
  let n = 2;
  while (taken.has(`Untitled draft ${n}`)) n++;
  return `Untitled draft ${n}`;
}

export function createDoc(
  library: Library,
  init: Partial<Pick<DraftDoc, 'title' | 'content'>> = {},
  now = Date.now(),
): { library: Library; doc: DraftDoc } {
  const doc: DraftDoc = {
    id: newId(),
    title: init.title?.trim() || untitledName(library),
    content: init.content ?? '',
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  return { library: { ...library, docs: [...library.docs, doc], activeId: doc.id }, doc };
}

function patch(library: Library, id: string, change: Partial<DraftDoc>): Library {
  return { ...library, docs: library.docs.map((d) => (d.id === id ? { ...d, ...change } : d)) };
}

export function updateContent(library: Library, id: string, content: string, now = Date.now()): Library {
  const doc = library.docs.find((d) => d.id === id);
  if (!doc || doc.content === content) return library;
  return patch(library, id, { content, updatedAt: now });
}

export function renameDoc(library: Library, id: string, title: string, now = Date.now()): Library {
  const clean = title.replace(/\s+/g, ' ').trim().slice(0, 120);
  const doc = library.docs.find((d) => d.id === id);
  if (!doc || !clean || clean === doc.title) return library;
  return patch(library, id, { title: clean, updatedAt: now });
}

export function duplicateDoc(library: Library, id: string, now = Date.now()): Library {
  const source = library.docs.find((d) => d.id === id);
  if (!source) return library;
  const taken = new Set(library.docs.map((d) => d.title));
  let title = `${source.title} (copy)`;
  let n = 2;
  while (taken.has(title)) title = `${source.title} (copy ${n++})`;
  return createDoc(library, { title, content: source.content }, now).library;
}

/** Moves a draft to "Recently deleted" and opens the next one. */
export function trashDoc(library: Library, id: string, now = Date.now()): Library {
  const next = patch(library, id, { deletedAt: now });
  if (next.activeId !== id) return next;
  return { ...next, activeId: liveDocs(next)[0]?.id ?? null };
}

export function restoreDoc(library: Library, id: string, now = Date.now()): Library {
  const next = patch(library, id, { deletedAt: null, updatedAt: now });
  return { ...next, activeId: id };
}

/** Removes a deleted draft for good. */
export function purgeDoc(library: Library, id: string): Library {
  const docs = library.docs.filter((d) => d.id !== id);
  return { ...library, docs, activeId: library.activeId === id ? null : library.activeId };
}

export function openDoc(library: Library, id: string): Library {
  return library.activeId === id ? library : { ...library, activeId: id };
}
