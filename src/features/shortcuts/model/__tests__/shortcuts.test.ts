import { describe, expect, it } from 'vitest';
import { SHORTCUTS, matchGlobalShortcut } from '../shortcuts';

const key = (over: Partial<KeyboardEvent>) =>
  ({ key: '', code: '', ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...over }) as KeyboardEvent;

describe('matchGlobalShortcut', () => {
  it.each([
    [{ ctrlKey: true, key: 's' }, 'save'],
    [{ ctrlKey: true, key: 'N' }, 'newDraft'],
    [{ altKey: true, key: 'ñ', code: 'KeyN' }, 'newDraft'],
    [{ ctrlKey: true, shiftKey: true, key: 'P' }, 'togglePreview'],
    [{ altKey: true, key: 'π', code: 'KeyP' }, 'togglePreview'],
    [{ ctrlKey: true, key: '/' }, 'toggleHelp'],
    [{ ctrlKey: true, key: ':', code: 'Slash' }, 'toggleHelp'],
  ])('maps %o to %s on Windows and Linux', (event, command) => {
    expect(matchGlobalShortcut(key(event), false)).toBe(command);
  });

  it('uses Cmd instead of Ctrl on a Mac', () => {
    expect(matchGlobalShortcut(key({ metaKey: true, key: 's' }), true)).toBe('save');
    expect(matchGlobalShortcut(key({ ctrlKey: true, key: 's' }), true)).toBeNull();
  });

  it('ignores ordinary typing and editor-only shortcuts', () => {
    expect(matchGlobalShortcut(key({ key: 's' }), false)).toBeNull();
    expect(matchGlobalShortcut(key({ ctrlKey: true, key: 'b' }), false)).toBeNull();
    expect(matchGlobalShortcut(key({ ctrlKey: true, shiftKey: true, key: 's' }), false)).toBeNull();
  });
});

describe('SHORTCUTS', () => {
  it('documents every global command', () => {
    const described = SHORTCUTS.map((s) => s.does).join(' ');
    for (const words of ['Save now', 'New draft', 'preview', 'Open this list']) expect(described).toContain(words);
  });
});
