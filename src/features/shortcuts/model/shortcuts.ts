import { altKey, modKey } from '../../../shared/lib/platform';

export interface ShortcutHelp {
  keys: string[];
  does: string;
  alt?: string[];
}

/** Everything listed in the shortcuts sheet, in the order shown. */
export const SHORTCUTS: ShortcutHelp[] = [
  { keys: [modKey, 'S'], does: 'Save now (Draftlet also saves as you type)' },
  { keys: [modKey, 'N'], does: 'New draft', alt: [altKey, 'N'] },
  { keys: [modKey, 'B'], does: 'Bold' },
  { keys: [modKey, 'I'], does: 'Italic' },
  { keys: [modKey, 'K'], does: 'Insert link' },
  { keys: [modKey, 'E'], does: 'Inline code' },
  { keys: [modKey, 'Shift', 'X'], does: 'Strikethrough' },
  { keys: [modKey, 'Shift', 'P'], does: 'Show or hide the preview', alt: [altKey, 'P'] },
  { keys: [modKey, 'Z'], does: 'Undo' },
  { keys: [modKey, 'Shift', 'Z'], does: 'Redo' },
  { keys: ['Tab'], does: 'Indent a list item' },
  { keys: [modKey, '/'], does: 'Open this list' },
];

/** App-wide commands (formatting keys belong to the editor itself). */
export type GlobalCommand = 'save' | 'newDraft' | 'togglePreview' | 'toggleHelp';

type KeyLike = Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>;

/**
 * Which global command a key press asks for, if any. `mac` decides whether
 * the primary modifier is Cmd or Ctrl. Alt variants exist because some
 * browsers keep Ctrl+N and Ctrl+Shift+P for themselves.
 */
export function matchGlobalShortcut(e: KeyLike, mac: boolean): GlobalCommand | null {
  const mod = mac ? e.metaKey : e.ctrlKey;
  const key = e.key.toLowerCase();
  const { code } = e;
  if (mod && !e.shiftKey && key === 's') return 'save';
  if ((mod && !e.shiftKey && key === 'n') || (e.altKey && !mod && code === 'KeyN')) return 'newDraft';
  if ((mod && e.shiftKey && key === 'p') || (e.altKey && !mod && code === 'KeyP')) return 'togglePreview';
  if (mod && (key === '/' || code === 'Slash')) return 'toggleHelp';
  return null;
}
