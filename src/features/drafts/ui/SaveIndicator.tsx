import { useEffect, useState } from 'react';
import { relativeTime } from '../../../shared/lib/relativeTime';
import type { SaveState } from '../hooks/useLibrary';
import { saveErrorText } from '../model/saveErrors';

/** The status-bar note saying whether the draft is safely stored. */
export function SaveIndicator({ state }: { state: SaveState }) {
  // Re-render every 30 s so "Saved locally 2 min ago" stays true.
  const [, tick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => tick((n) => n + 1), 30_000);
    return () => window.clearInterval(id);
  }, []);
  if (state.kind === 'error') {
    return (
      <span className="save save--error" title={saveErrorText(state.reason)}>
        <span className="save__dot" /> Not saved
      </span>
    );
  }
  return (
    <span className={`save save--${state.kind}`} aria-live="polite">
      <span className="save__dot" />
      {state.kind === 'saving' ? 'Saving…' : `Saved locally ${relativeTime(state.at)}`}
    </span>
  );
}
