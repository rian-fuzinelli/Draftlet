import { useCallback, useEffect, useState } from 'react';
import { readPref, writePref } from '../../../shared/lib/preferences';
import {
  MODES,
  MODE_KEY,
  SIDEBAR_KEY,
  THEMES,
  THEME_KEY,
  editingMode,
  effectiveMode as resolveMode,
  otherTheme,
  toggledPreviewMode,
  type Mode,
  type Theme,
} from '../model/viewMode';

function systemTheme(): Theme {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'paper';
}

/**
 * View mode, theme and sidebar visibility, remembered in localStorage.
 * `compact` is true on narrow screens, where Split is not available.
 */
export function useViewPreferences(compact: boolean) {
  const [mode, setModeState] = useState<Mode>(() => readPref(MODE_KEY, MODES, 'split'));
  const [theme, setTheme] = useState<Theme>(() => readPref(THEME_KEY, THEMES, systemTheme()));
  const [sidebarOpen, setSidebarOpen] = useState(() => readPref(SIDEBAR_KEY, ['open', 'closed'], 'open') === 'open');

  const effectiveMode = resolveMode(mode, compact);

  const setMode = useCallback((m: Mode) => {
    setModeState(m);
    writePref(MODE_KEY, m);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    writePref(THEME_KEY, theme);
  }, [theme]);

  const togglePreview = useCallback(() => setMode(toggledPreviewMode(effectiveMode, compact)), [effectiveMode, compact, setMode]);

  const ensureEditing = useCallback(() => {
    const next = editingMode(effectiveMode, compact);
    if (next !== effectiveMode) setMode(next);
  }, [effectiveMode, compact, setMode]);

  const toggleTheme = useCallback(() => setTheme(otherTheme), []);

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((open) => {
      writePref(SIDEBAR_KEY, open ? 'closed' : 'open');
      return !open;
    });
  }, []);

  return {
    mode,
    effectiveMode,
    setMode,
    togglePreview,
    ensureEditing,
    theme,
    toggleTheme,
    sidebarOpen,
    setSidebarOpen,
    toggleSidebar,
  };
}
