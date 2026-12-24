/** Which panes the editor shows. */
export type Mode = 'write' | 'split' | 'read';
/** The paper colour: light ("paper") or dark ("night"). */
export type Theme = 'paper' | 'night';

export const MODES: readonly Mode[] = ['write', 'split', 'read'];
export const THEMES: readonly Theme[] = ['paper', 'night'];

export const THEME_KEY = 'draftlet.theme';
export const MODE_KEY = 'draftlet.mode';
export const SIDEBAR_KEY = 'draftlet.sidebar';

/** On narrow screens there is no room for two panes, so Split becomes Write. */
export function effectiveMode(mode: Mode, compact: boolean): Mode {
  return compact && mode === 'split' ? 'write' : mode;
}

/**
 * The mode after "show or hide the preview": Read goes back to editing,
 * Split hides the preview, and Write shows it (beside the text when there
 * is room, instead of the text when there is not).
 */
export function toggledPreviewMode(current: Mode, compact: boolean): Mode {
  if (current === 'read') return compact ? 'write' : 'split';
  if (current === 'split') return 'write';
  return compact ? 'read' : 'split';
}

/** The mode to switch to when the writer needs to type (for example, a new draft). */
export function editingMode(current: Mode, compact: boolean): Mode {
  return current === 'read' ? (compact ? 'write' : 'split') : current;
}

export function otherTheme(theme: Theme): Theme {
  return theme === 'paper' ? 'night' : 'paper';
}
