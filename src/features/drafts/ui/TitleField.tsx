import { useEffect, useState, type RefObject } from 'react';
import { PenLine } from 'lucide-react';

interface TitleFieldProps {
  value: string;
  onCommit: (title: string) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
}

/**
 * The draft's title, editable in place. Commits on blur or Enter; Escape and
 * an empty title restore the previous value.
 */
export function TitleField({ value, onCommit, inputRef }: TitleFieldProps) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <label className="titlefield">
      <span className="sr-only">Draft title</span>
      <input
        ref={inputRef}
        value={draft}
        maxLength={120}
        spellCheck={false}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => (draft.trim() ? onCommit(draft) : setDraft(value))}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') {
            const input = e.currentTarget;
            setDraft(value);
            window.setTimeout(() => input.blur());
          }
        }}
      />
      <PenLine size={13} className="titlefield__icon" aria-hidden="true" />
    </label>
  );
}
