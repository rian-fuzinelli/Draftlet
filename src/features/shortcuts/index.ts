// Shortcuts slice: app-wide keyboard commands and the shortcuts sheet.
export { SHORTCUTS, matchGlobalShortcut, type GlobalCommand, type ShortcutHelp } from './model/shortcuts';
export { useGlobalShortcuts, type ShortcutHandlers } from './hooks/useGlobalShortcuts';
export { ShortcutsDialog, Keys } from './ui/ShortcutsDialog';
