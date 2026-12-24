import { useEffect, useRef } from 'react';
import { isMac } from '../../../shared/lib/platform';
import { matchGlobalShortcut, type GlobalCommand } from '../model/shortcuts';

export type ShortcutHandlers = Record<GlobalCommand, () => void>;

/**
 * Listens for the app-wide shortcuts on the window (in the capture phase, so
 * they work while the editor has focus) and runs the matching handler.
 */
export function useGlobalShortcuts(handlers: ShortcutHandlers, mac = isMac): void {
  const latest = useRef(handlers);
  latest.current = handlers;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const command = matchGlobalShortcut(e, mac);
      if (!command) return;
      e.preventDefault();
      latest.current[command]();
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [mac]);
}
