/** True on Apple platforms, where the command key replaces Ctrl. */
export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform);

/** The label of the primary modifier key on this platform. */
export const modKey = isMac ? '⌘' : 'Ctrl';

/** The label of the Alt/Option key on this platform. */
export const altKey = isMac ? '⌥' : 'Alt';
