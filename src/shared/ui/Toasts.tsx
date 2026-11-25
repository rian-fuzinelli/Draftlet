import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

export interface Toast {
  id: number;
  message: ReactNode;
  tone?: 'plain' | 'export' | 'warn';
  action?: { label: string; run: () => void };
}

type Push = (toast: Omit<Toast, 'id'>, ms?: number) => void;
const ToastContext = createContext<Push>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(1);

  const dismiss = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), []);

  const push = useCallback<Push>(
    (toast, ms = 3200) => {
      const id = next.current++;
      setToasts((all) => [...all.slice(-2), { ...toast, id }]);
      window.setTimeout(() => dismiss(id), toast.action ? ms + 3000 : ms);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.tone ?? 'plain'}`}>
            {t.tone === 'export' && <PaperPlane />}
            <span className="toast__msg">{t.message}</span>
            {t.action && (
              <button
                className="toast__action"
                onClick={() => {
                  t.action!.run();
                  dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** The sheet, folded into a plane, leaving for your downloads folder. */
function PaperPlane() {
  return (
    <svg className="toast__plane" width="22" height="18" viewBox="0 0 22 18" aria-hidden="true">
      <path d="M1.5 8.2 20.5 1.5 15 16.5l-4.6-5.3L1.5 8.2Z" fill="var(--sheet)" stroke="var(--ink)" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="m10.4 11.2 10.1-9.7M10.4 11.2l-.6 5 2.6-2.7" fill="none" stroke="var(--ink)" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}
