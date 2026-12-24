import { forwardRef, useDeferredValue, useMemo } from 'react';
import { renderMarkdown } from '../model/markdown';
import './prose.css';

interface PreviewProps {
  source: string;
  className?: string;
  label?: string;
}

/** Rendered, sanitized Markdown. Rendering is deferred so typing never lags. */
export const Preview = forwardRef<HTMLDivElement, PreviewProps>(function Preview(
  { source, className = '', label = 'Preview' },
  ref,
) {
  const deferred = useDeferredValue(source);
  const html = useMemo(() => renderMarkdown(deferred), [deferred]);
  return (
    <div
      ref={ref}
      className={`prose ${className}`}
      aria-label={label}
      role="region"
      // Safe: renderMarkdown sanitizes with DOMPurify.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});
