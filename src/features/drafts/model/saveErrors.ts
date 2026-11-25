import type { SaveResult } from './library';

export type SaveFailure = Extract<SaveResult, { ok: false }>['reason'];

/** What to tell the writer when a save fails, and what to do about it. */
export function saveErrorText(reason: SaveFailure): string {
  return reason === 'quota'
    ? 'Not saved: this browser’s storage for Draftlet is full. Export your draft, then delete old ones.'
    : 'Not saved: this browser is blocking local storage (private mode or site settings). Export to keep your work.';
}
