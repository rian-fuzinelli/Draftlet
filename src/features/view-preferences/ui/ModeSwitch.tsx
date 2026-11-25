import type { ReactNode } from 'react';
import { Columns2, Eye, PenLine } from 'lucide-react';
import type { Mode } from '../model/viewMode';

interface ModeSwitchProps {
  mode: Mode;
  compact: boolean;
  onChange: (mode: Mode) => void;
}

/** Write / Split / Read. On narrow screens Split is hidden and Read is called Preview. */
export function ModeSwitch({ mode, compact, onChange }: ModeSwitchProps) {
  const options: { id: Mode; label: string; icon: ReactNode }[] = [
    { id: 'write', label: 'Write', icon: <PenLine size={15} /> },
    ...(compact ? [] : [{ id: 'split' as Mode, label: 'Split', icon: <Columns2 size={15} /> }]),
    { id: 'read', label: compact ? 'Preview' : 'Read', icon: <Eye size={15} /> },
  ];
  return (
    <div className="modeswitch" role="radiogroup" aria-label="View">
      {options.map((o) => (
        <button
          key={o.id}
          role="radio"
          aria-checked={mode === o.id}
          aria-label={o.label}
          className={`modeswitch__opt ${mode === o.id ? 'is-on' : ''}`}
          onClick={() => onChange(o.id)}
        >
          {o.icon}
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}
