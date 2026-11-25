import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { altKey, modKey } from '../../../shared/lib/platform';
import { SHORTCUTS } from '../model/shortcuts';

export function Keys({ keys }: { keys: string[] }) {
  return (
    <span className="keys">
      {keys.map((k, i) => (
        <kbd key={i}>{k}</kbd>
      ))}
    </span>
  );
}

/** The keyboard shortcuts sheet, a native modal `<dialog>`. */
export function ShortcutsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="shortcuts-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="dialog__sheet">
        <header className="dialog__head">
          <h2 id="shortcuts-title">Keyboard shortcuts</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </header>
        <table className="shortcuts">
          <tbody>
            {SHORTCUTS.map((s) => (
              <tr key={s.does}>
                <td>
                  <Keys keys={s.keys} />
                  {s.alt && (
                    <>
                      <span className="shortcuts__or">or</span>
                      <Keys keys={s.alt} />
                    </>
                  )}
                </td>
                <td>{s.does}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="dialog__note">
          Some browsers keep {modKey}+N and {modKey}+Shift+P for themselves (new window, private window). The {altKey}{' '}
          versions always reach Draftlet.
        </p>
      </div>
    </dialog>
  );
}
