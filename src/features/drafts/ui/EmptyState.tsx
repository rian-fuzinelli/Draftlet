import { Plus } from 'lucide-react';
import { altKey } from '../../../shared/lib/platform';

interface EmptyStateProps {
  onNew: () => void;
  hasTrash: boolean;
  onShowDrafts: () => void;
}

/** Shown in place of the editor when the library has no live drafts. */
export function EmptyState({ onNew, hasTrash, onShowDrafts }: EmptyStateProps) {
  return (
    <div className="empty">
      <svg className="empty__art" viewBox="0 0 220 170" aria-hidden="true">
        <g className="empty__pad">
          <rect x="44" y="30" width="132" height="128" rx="4" fill="var(--paper-deep)" stroke="var(--line-strong)" strokeWidth="1.5" transform="rotate(-4 110 94)" />
          <path d="M40 24h104l28 28v104a3 3 0 0 1-3 3H40a3 3 0 0 1-3-3V27a3 3 0 0 1 3-3Z" fill="var(--sheet)" stroke="var(--ink)" strokeWidth="1.8" />
          <path d="M144 24v28h28Z" fill="var(--sage)" stroke="var(--ink)" strokeWidth="1.8" strokeLinejoin="round" />
          {[72, 90, 108, 126, 144].map((y) => (
            <path key={y} d={`M46 ${y}h118`} stroke="var(--rule)" strokeWidth="1.2" />
          ))}
          <path d="M62 30v126" stroke="var(--clay)" strokeWidth="1.2" opacity=".7" />
          <path className="empty__cursor" d="M72 77v14" stroke="var(--clay)" strokeWidth="2.4" strokeLinecap="round" />
        </g>
        <path d="M150 8c8 3 10 12 4 18l-26 30c-4 5-12 4-14-2" fill="none" stroke="var(--blue)" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <h1 className="empty__title">A blank page, ready when you are.</h1>
      <p className="empty__text">You have no drafts in this browser.</p>
      <div className="empty__actions">
        <button className="btn btn--primary" onClick={onNew}>
          <Plus size={16} /> New draft
        </button>
        {hasTrash && (
          <button className="btn" onClick={onShowDrafts}>
            Open Recently deleted
          </button>
        )}
      </div>
      <p className="empty__hint">
        <kbd>{altKey}</kbd> <kbd>N</kbd> also starts one.
      </p>
    </div>
  );
}
