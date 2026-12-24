/** Small hand-made drawings used across the landing page. */

export function GitHubMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

export function PaperClip({ className = '' }: { className?: string }) {
  return (
    <svg className={className} width="34" height="92" viewBox="0 0 34 92" aria-hidden="true">
      <path
        d="M11 30V14a8 8 0 0 1 16 0v58a12 12 0 0 1-24 0V22"
        fill="none"
        stroke="var(--blue-ink)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M11 30v40" fill="none" stroke="var(--blue-ink)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** A pencil-ish arrow. `d` is the stroke; the head is added at its end. */
export function Scribble({ d, className = '' }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 70" aria-hidden="true">
      <defs>
        <marker id="scribble-head" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1 7 5 1 9" fill="none" stroke="var(--clay)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>
      <path d={d} fill="none" stroke="var(--clay)" strokeWidth="1.6" strokeLinecap="round" markerEnd="url(#scribble-head)" />
    </svg>
  );
}
