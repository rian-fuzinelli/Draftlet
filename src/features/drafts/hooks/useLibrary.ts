import { useCallback, useEffect, useRef, useState } from 'react';
import {
  STORAGE_KEY,
  createDoc,
  loadLibrary,
  saveLibrary,
  type Library,
  type SaveResult,
} from '../model/library';
import type { SaveFailure } from '../model/saveErrors';
import { WELCOME_DOC, WELCOME_TITLE } from '../../../shared/content/samples';

export type SaveState =
  | { kind: 'saved'; at: number }
  | { kind: 'saving' }
  | { kind: 'error'; reason: SaveFailure };

const SEEN_KEY = 'draftlet.welcomed';
const SAVE_DELAY = 450;

function getStorage(): Storage | null {
  try {
    const s = window.localStorage;
    const probe = '__draftlet_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

function initialLibrary(storage: Storage | null): Library {
  const library = loadLibrary(storage);
  if (library.docs.length > 0) return library;
  // First visit: open with a welcome draft. After that an empty library
  // stays empty, so deleting everything really means everything.
  let welcomed = false;
  try {
    welcomed = storage?.getItem(SEEN_KEY) === '1';
    storage?.setItem(SEEN_KEY, '1');
  } catch {
    /* storage blocked; the welcome draft just won't persist */
  }
  if (welcomed) return library;
  return createDoc(library, { title: WELCOME_TITLE, content: WELCOME_DOC }).library;
}

/**
 * Owns the library: React state in memory, mirrored to localStorage a moment
 * after each change. `revision` bumps when another tab changes the library,
 * so the editor can reload the document it shows.
 */
export function useLibrary() {
  const storage = useRef<Storage | null>(null);
  if (storage.current === null && typeof window !== 'undefined') storage.current = getStorage();

  const [library, setLibrary] = useState<Library>(() => initialLibrary(storage.current));
  const [saveState, setSaveState] = useState<SaveState>(() =>
    storage.current ? { kind: 'saved', at: Date.now() } : { kind: 'error', reason: 'unavailable' },
  );
  const [revision, setRevision] = useState(0);
  const latest = useRef(library);
  const timer = useRef<number | undefined>(undefined);
  const dirty = useRef(false);
  const skipNextSave = useRef(true);

  const writeNow = useCallback((): SaveResult => {
    window.clearTimeout(timer.current);
    dirty.current = false;
    const result = saveLibrary(storage.current, latest.current);
    setSaveState(result.ok ? { kind: 'saved', at: Date.now() } : { kind: 'error', reason: result.reason });
    return result;
  }, []);

  // Debounced autosave on every change.
  useEffect(() => {
    latest.current = library;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      // Persist the welcome draft on first load.
      if (storage.current && !storage.current.getItem(STORAGE_KEY)) writeNow();
      return;
    }
    dirty.current = true;
    setSaveState({ kind: 'saving' });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(writeNow, SAVE_DELAY);
  }, [library, writeNow]);

  // Never lose the last keystrokes when the tab closes or is hidden.
  useEffect(() => {
    const flush = () => {
      if (dirty.current) writeNow();
    };
    const onVisibility = () => document.visibilityState === 'hidden' && flush();
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [writeNow]);

  // Another Draftlet tab saved: take its version.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || dirty.current) return;
      skipNextSave.current = true;
      setLibrary(loadLibrary(storage.current));
      setRevision((r) => r + 1);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const update = useCallback((change: (library: Library) => Library) => {
    setLibrary((current) => change(current));
  }, []);

  return { library, update, saveState, saveNow: writeNow, revision, storageAvailable: storage.current !== null };
}
