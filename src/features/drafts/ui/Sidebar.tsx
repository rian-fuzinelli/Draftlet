import { useEffect, useState } from 'react';
import { Copy, Ellipsis, Pencil, Plus, Trash, X } from 'lucide-react';
import { MenuItem } from '../../../shared/ui/MenuItem';
import { Popover } from '../../../shared/ui/Popover';
import { altKey } from '../../../shared/lib/platform';
import { relativeTime } from '../../../shared/lib/relativeTime';
import { liveDocs, trashedDocs, type Library } from '../model/library';
import { excerpt } from '../model/excerpt';
import { TrashRow } from './TrashRow';

export interface SidebarProps {
  library: Library;
  onOpen: (id: string) => void;
  onNew: () => void;
  onRename: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onRestore: (id: string) => void;
  onPurge: (id: string) => void;
  onClose?: () => void;
}

/** The list of drafts, their actions, and the Recently deleted bin. */
export function Sidebar(props: SidebarProps) {
  const { library, onOpen, onNew, onClose } = props;
  const live = liveDocs(library);
  const trash = trashedDocs(library);
  const [showTrash, setShowTrash] = useState(false);
  // With no drafts left, the deleted ones are the useful thing to show.
  const nothingLive = live.length === 0 && trash.length > 0;
  useEffect(() => {
    if (nothingLive) setShowTrash(true);
  }, [nothingLive]);

  return (
    <nav className="sidebar" aria-label="Drafts">
      <div className="sidebar__head">
        <h2 className="sidebar__title">Drafts</h2>
        <span className="sidebar__count">{live.length}</span>
        <button className="icon-btn tip tip--below tip--end" data-tip={`New draft  Alt+N`} onClick={onNew} aria-label="New draft">
          <Plus size={17} />
        </button>
        {onClose && (
          <button className="icon-btn sidebar__close" onClick={onClose} aria-label="Close drafts">
            <X size={17} />
          </button>
        )}
      </div>

      <ul className="doclist">
        {live.map((doc) => (
          <li key={doc.id} className={`doclist__item ${doc.id === library.activeId ? 'is-active' : ''}`}>
            <button
              className="doclist__open"
              onClick={() => onOpen(doc.id)}
              aria-current={doc.id === library.activeId ? 'page' : undefined}
            >
              <span className="doclist__name">{doc.title}</span>
              <span className="doclist__meta">
                {relativeTime(doc.updatedAt)} <span aria-hidden="true">/</span> {excerpt(doc)}
              </span>
            </button>
            <Popover
              className="doclist__more"
              trigger={({ toggle, ...aria }) => (
                <button className="icon-btn" onClick={toggle} aria-label={`More for ${doc.title}`} {...aria}>
                  <Ellipsis size={16} />
                </button>
              )}
            >
              {(close) => (
                <>
                  <MenuItem icon={<Pencil size={15} />} onClick={() => (close(), props.onRename(doc.id))}>
                    Rename
                  </MenuItem>
                  <MenuItem icon={<Copy size={15} />} onClick={() => (close(), props.onDuplicate(doc.id))}>
                    Duplicate
                  </MenuItem>
                  <MenuItem icon={<Trash size={15} />} tone="danger" onClick={() => (close(), props.onDelete(doc.id))}>
                    Delete
                  </MenuItem>
                </>
              )}
            </Popover>
          </li>
        ))}
      </ul>

      {live.length === 0 && <p className="sidebar__empty">No drafts. Press {altKey}+N to start one.</p>}

      <div className="sidebar__foot">
        {trash.length > 0 && (
          <button className="trash-toggle" onClick={() => setShowTrash((s) => !s)} aria-expanded={showTrash}>
            <Trash size={14} />
            Recently deleted <span className="sidebar__count">{trash.length}</span>
          </button>
        )}
        {showTrash && trash.length > 0 && (
          <ul className="trashlist">
            {trash.map((doc) => (
              <TrashRow key={doc.id} doc={doc} onRestore={props.onRestore} onPurge={props.onPurge} />
            ))}
            <li className="trashlist__note">Deleted drafts are kept here for 30 days.</li>
          </ul>
        )}
        <p className="sidebar__privacy">
          <span className="dot" aria-hidden="true" /> Stored only in this browser.
        </p>
      </div>
    </nav>
  );
}
