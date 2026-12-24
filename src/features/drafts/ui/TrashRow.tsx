import { useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import type { DraftDoc } from '../model/library';

interface TrashRowProps {
  doc: DraftDoc;
  onRestore: (id: string) => void;
  onPurge: (id: string) => void;
}

/** A deleted draft: restore it, or delete it forever after a second click. */
export function TrashRow({ doc, onRestore, onPurge }: TrashRowProps) {
  const [confirming, setConfirming] = useState(false);
  return (
    <li className="trashlist__item">
      <span className="trashlist__name">{doc.title}</span>
      {confirming ? (
        <span className="trashlist__actions">
          <button className="text-btn text-btn--danger" onClick={() => onPurge(doc.id)}>
            Delete forever
          </button>
          <button className="text-btn" onClick={() => setConfirming(false)}>
            Keep
          </button>
        </span>
      ) : (
        <span className="trashlist__actions">
          <button className="text-btn" onClick={() => onRestore(doc.id)}>
            <RotateCcw size={13} /> Restore
          </button>
          <button className="icon-btn icon-btn--sm" aria-label={`Delete ${doc.title} forever`} onClick={() => setConfirming(true)}>
            <X size={14} />
          </button>
        </span>
      )}
    </li>
  );
}
