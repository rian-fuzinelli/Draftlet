import { Moon, Sun } from 'lucide-react';
import type { Theme } from '../model/viewMode';

/** Switches between day paper and night paper. */
export function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  return (
    <button
      className="icon-btn tip tip--below"
      data-tip={theme === 'paper' ? 'Night paper' : 'Day paper'}
      aria-label={theme === 'paper' ? 'Switch to dark theme' : 'Switch to light theme'}
      onClick={onToggle}
    >
      {theme === 'paper' ? <Moon size={17} /> : <Sun size={17} />}
    </button>
  );
}
