import { describe, expect, it } from 'vitest';
import {
  STORAGE_KEY,
  TRASH_DAYS,
  activeDoc,
  createDoc,
  duplicateDoc,
  emptyLibrary,
  liveDocs,
  loadLibrary,
  purgeDoc,
  renameDoc,
  restoreDoc,
  saveLibrary,
  trashDoc,
  trashedDocs,
  updateContent,
} from '../library';

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (k) => void data.delete(k),
    setItem: (k, v) => void data.set(k, v),
  };
}

describe('library', () => {
  it('creates documents with unique untitled names and opens them', () => {
    let lib = createDoc(emptyLibrary(), {}, 1).library;
    lib = createDoc(lib, {}, 2).library;
    expect(liveDocs(lib).map((d) => d.title)).toEqual(['Untitled draft 2', 'Untitled draft']);
    expect(activeDoc(lib)?.title).toBe('Untitled draft 2');
  });

  it('updates content and ignores no-op edits', () => {
    const { library, doc } = createDoc(emptyLibrary(), { content: 'a' }, 1);
    expect(updateContent(library, doc.id, 'a', 5)).toBe(library);
    const next = updateContent(library, doc.id, 'b', 5);
    expect(activeDoc(next)).toMatchObject({ content: 'b', updatedAt: 5 });
  });

  it('renames, trimming whitespace and refusing empty titles', () => {
    const { library, doc } = createDoc(emptyLibrary(), { title: 'One' });
    expect(activeDoc(renameDoc(library, doc.id, '  Two   words '))?.title).toBe('Two words');
    expect(renameDoc(library, doc.id, '   ')).toBe(library);
  });

  it('duplicates with a "(copy)" suffix and opens the copy', () => {
    const { library, doc } = createDoc(emptyLibrary(), { title: 'Notes', content: 'x' });
    const once = duplicateDoc(library, doc.id);
    const twice = duplicateDoc(once, doc.id);
    expect(liveDocs(twice).map((d) => d.title).sort()).toEqual(['Notes', 'Notes (copy 2)', 'Notes (copy)']);
    expect(activeDoc(twice)?.content).toBe('x');
  });

  it('moves deleted drafts to trash, restores and purges them', () => {
    let { library } = createDoc(emptyLibrary(), { title: 'A' }, 1);
    const b = createDoc(library, { title: 'B' }, 2);
    library = trashDoc(b.library, b.doc.id, 3);
    expect(liveDocs(library).map((d) => d.title)).toEqual(['A']);
    expect(activeDoc(library)?.title).toBe('A');
    expect(trashedDocs(library).map((d) => d.title)).toEqual(['B']);
    library = restoreDoc(library, b.doc.id, 4);
    expect(activeDoc(library)?.title).toBe('B');
    library = purgeDoc(trashDoc(library, b.doc.id), b.doc.id);
    expect(library.docs.map((d) => d.title)).toEqual(['A']);
  });

  it('round-trips through storage and drops expired trash', () => {
    const storage = memoryStorage();
    const { library, doc } = createDoc(emptyLibrary(), { title: 'Keep' }, 1);
    const old = createDoc(library, { title: 'Old' }, 1);
    const withTrash = trashDoc(old.library, old.doc.id, 0);
    expect(saveLibrary(storage, withTrash)).toEqual({ ok: true });
    const later = TRASH_DAYS * 24 * 60 * 60 * 1000 + 1;
    const loaded = loadLibrary(storage, later);
    expect(loaded.docs.map((d) => d.title)).toEqual(['Keep']);
    expect(loaded.activeId).toBe(doc.id);
  });

  it('survives corrupted storage', () => {
    const storage = memoryStorage();
    storage.setItem(STORAGE_KEY, '{not json');
    expect(loadLibrary(storage)).toEqual(emptyLibrary());
    storage.setItem(STORAGE_KEY, JSON.stringify({ docs: [{ id: 1 }, null], activeId: 'x' }));
    expect(loadLibrary(storage).docs).toEqual([]);
  });

  it('reports a full storage instead of throwing', () => {
    const full = memoryStorage();
    full.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
    expect(saveLibrary(full, emptyLibrary())).toEqual({ ok: false, reason: 'quota' });
    expect(saveLibrary(null, emptyLibrary())).toEqual({ ok: false, reason: 'unavailable' });
  });
});
