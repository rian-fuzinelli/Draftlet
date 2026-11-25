import './logo.css';

interface MarkProps {
  size?: number;
  /** Plays the corner-fold once on mount and again on hover. */
  animated?: boolean;
  className?: string;
}

/**
 * The Draftlet mark: a small sheet with its corner folded down, one written
 * line, and a cursor waiting on the next one.
 */
export function Mark({ size = 28, animated = true, className = '' }: MarkProps) {
  return (
    <svg
      className={`mark ${animated ? 'mark--animated' : ''} ${className}`}
      width={size}
      height={(size * 32) / 28}
      viewBox="0 0 28 32"
      aria-hidden="true"
      focusable="false"
    >
      <g transform="rotate(-6 14 16)">
        <path
          className="mark__sheet"
          d="M4 3h12l9.5 9.5V28a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 28V4.5A1.5 1.5 0 0 1 4 3Z"
        />
        <path className="mark__flap" d="M16 3h9.5v9.5Z" />
        <path className="mark__line" d="M6.5 19.5c1.5-2.2 3-2.2 4.5 0s3 2.2 4.5 0" />
        <path className="mark__cursor" d="M19 15.5v7.5" />
      </g>
    </svg>
  );
}

export function Wordmark({ size = 26 }: { size?: number }) {
  return (
    <span className="wordmark" style={{ fontSize: size * 0.78 }}>
      <Mark size={size} />
      <span className="wordmark__text">draftlet</span>
    </span>
  );
}
